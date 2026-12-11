import {
  computeDepartureMetrics,
  resolveRiderOptions,
} from './departure-metrics';
import { ReservationsController } from './reservations.controller';

describe('departure-metrics', () => {
  const futureStart = new Date(Date.now() + 30 * 86400000);
  const futureEnd = new Date(futureStart.getTime() + 10 * 86400000);

  const deluxePkg = {
    id: 10,
    title: 'Deluxe Ladakh Bike Expedition: Srinagar to New Delhi',
    slug: 'srinagar-leh-manali-delhi-deluxe-bike-expedition',
    route: 'Srinagar to New Delhi',
    duration: '10N/11D',
    discountedPrice: 34999,
    bookingAmount: 2500,
    bikeOptions: [
      { key: 'dual', label: 'Dual Rider', bike: 'Himalayan 411', totalPrice: 34999, included: true },
      { key: 'solo', label: 'Solo Rider', bike: 'Himalayan 411', totalPrice: 44999 },
      { key: 'suv', label: 'Backup SUV Seat', bike: 'SUV', totalPrice: 31999 },
      { key: 'byob', label: 'Own Bike (BYOB)', bike: 'Own Bike', totalPrice: 24999 },
    ],
  };

  it('computes forming vs guaranteed thresholds accurately', () => {
    const forming = computeDepartureMetrics({
      id: 1,
      packageId: 10,
      package: deluxePkg,
      startDate: futureStart,
      endDate: futureEnd,
      seats: 30,
      minSeats: 15,
      bookedSeats: 10,
      interestedCount: 22,
      reservations: [{ seats: 2 }],
      _count: { interests: 3 },
    });

    expect(forming.confirmedJoined).toBe(10);
    expect(forming.heldSeats).toBe(2);
    expect(forming.joinedTotal).toBe(12);
    expect(forming.seatsToConfirm).toBe(3);
    expect(forming.isConfirmedDeparture).toBe(false);
    expect(forming.batchStage).toBe('forming');
    expect(forming.shownInterest).toBe(25);
    expect(forming.baseInterestedCount).toBe(22);
    expect(forming.depositPerSeat).toBe(2500);
    expect(forming.available).toBe(18);
  });

  it('switches to guaranteed when minSeats reached and filling_fast / almost_full / sold_out as seats fill', () => {
    const guaranteed = computeDepartureMetrics({
      id: 2,
      packageId: 10,
      package: deluxePkg,
      startDate: futureStart,
      endDate: futureEnd,
      seats: 30,
      minSeats: 15,
      bookedSeats: 15,
      reservations: [],
    });
    expect(guaranteed.isConfirmedDeparture).toBe(true);
    expect(guaranteed.seatsToConfirm).toBe(0);
    expect(guaranteed.batchStage).toBe('guaranteed');

    const filling = computeDepartureMetrics({
      id: 3,
      packageId: 10,
      package: deluxePkg,
      startDate: futureStart,
      endDate: futureEnd,
      seats: 30,
      minSeats: 15,
      bookedSeats: 18,
      reservations: [],
    });
    expect(filling.isFillingFast).toBe(true);
    expect(filling.batchStage).toBe('filling_fast');

    const almost = computeDepartureMetrics({
      id: 4,
      packageId: 10,
      package: deluxePkg,
      startDate: futureStart,
      endDate: futureEnd,
      seats: 30,
      minSeats: 15,
      bookedSeats: 27,
      reservations: [],
    });
    expect(almost.isAlmostFull).toBe(true);
    expect(almost.batchStage).toBe('almost_full');

    const full = computeDepartureMetrics({
      id: 5,
      packageId: 10,
      package: deluxePkg,
      startDate: futureStart,
      endDate: futureEnd,
      seats: 30,
      minSeats: 15,
      bookedSeats: 28,
      reservations: [{ seats: 2 }],
    });
    expect(full.isSoldOut).toBe(true);
    expect(full.available).toBe(0);
    expect(full.batchStage).toBe('sold_out');
  });

  it('extracts structured PDF rider options and handles legacy arrays cleanly', () => {
    const tiers = resolveRiderOptions(deluxePkg, 34999);
    expect(tiers).toHaveLength(4);
    expect(tiers.map((t) => t.price)).toEqual([34999, 44999, 31999, 24999]);

    const legacy = resolveRiderOptions({ bikeOptions: [{ name: 'RE Himalayan 450', price: 0 }] }, 42000);
    expect(legacy).toHaveLength(1);
    expect(legacy[0].price).toBe(42000);
  });

  it('supports Umling La 7N/8D min-7 threshold and 4 PDF tiers starting at 21,000', () => {
    const umlingPkg = {
      id: 11,
      title: 'Umling La Bike Expedition',
      slug: 'umling-la-bike-expedition',
      route: 'Leh to Leh (Umling La Circuit)',
      duration: '7N/8D',
      discountedPrice: 25000,
      bookingAmount: 2500,
      bikeOptions: [
        { key: 'dual', label: 'Dual Rider', totalPrice: 25000, included: true },
        { key: 'solo', label: 'Solo Rider', totalPrice: 32000 },
        { key: 'byob', label: 'Own Bike (BYOB)', totalPrice: 21000 },
        { key: 'suv', label: 'Backup SUV Seat', totalPrice: 21000 },
      ],
    };
    const m = computeDepartureMetrics({
      id: 20,
      packageId: 11,
      package: umlingPkg,
      startDate: futureStart,
      endDate: futureEnd,
      seats: 16,
      minSeats: 7,
      bookedSeats: 7,
      interestedCount: 28,
      reservations: [],
    });
    expect(m.isConfirmedDeparture).toBe(true);
    expect(m.batchStage).toBe('guaranteed');
    expect(m.minGroupSize).toBe(7);
    expect(m.depositPerSeat).toBe(2500);
    expect(m.riderOptions.map((r) => r.price)).toEqual([25000, 32000, 21000, 21000]);
  });
});

describe('ReservationsController interest & reservation logic', () => {
  it('toggles interest cleanly with visitorKey and calculates updated shownInterest', async () => {
    const mockPrisma: any = {
      departure: {
        findUnique: jest.fn().mockResolvedValue({
          id: 7,
          packageId: 10,
          interestedCount: 30,
          startDate: new Date(Date.now() + 20 * 86400000),
          package: { id: 10, title: 'Deluxe Trip' },
        }),
      },
      departureInterest: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 99 }),
        count: jest.fn().mockResolvedValue(4),
      },
    };
    const controller = new ReservationsController(mockPrisma);
    const result = await controller.toggleInterest(7, { visitorKey: 'visitor-abc' });
    expect(result).toEqual({
      departureId: 7,
      shownInterest: 34,
      userInterested: true,
    });
    expect(mockPrisma.departureInterest.create).toHaveBeenCalledTimes(1);
  });

  it('uses selected riderMode price and package bookingAmount inside reservation transaction', async () => {
    const future = new Date(Date.now() + 25 * 86400000);
    const createdStub = {
      id: 42,
      reference: 'WTL-R0042',
      departureId: 8,
      seats: 2,
      name: 'Rohan Mehta',
      phone: '+919999999999',
      amountPerSeat: 44999,
      totalAmount: 89998,
      depositDue: 5000,
    };

    const txMock: any = {
      departure: {
        findUnique: jest.fn().mockResolvedValue({
          id: 8,
          packageId: 10,
          startDate: future,
          seats: 30,
          bookedSeats: 16,
          price: 34999,
          package: {
            id: 10,
            title: 'Deluxe Trip',
            slug: 'srinagar-leh-manali-delhi-deluxe-bike-expedition',
            discountedPrice: 34999,
            bookingAmount: 2500,
            bikeOptions: [
              { key: 'dual', label: 'Dual Rider', totalPrice: 34999 },
              { key: 'solo', label: 'Solo Rider', totalPrice: 44999 },
            ],
          },
        }),
      },
      reservation: {
        findMany: jest.fn().mockResolvedValue([{ seats: 1 }]),
        findFirst: jest.fn().mockResolvedValue({ id: 41 }),
        create: jest.fn().mockResolvedValue(createdStub),
      },
      booking: {
        create: jest.fn().mockResolvedValue({ id: 1 }),
      },
    };

    const mockPrisma: any = {
      $transaction: jest.fn((fn: any) => fn(txMock)),
    };
    const controller = new ReservationsController(mockPrisma);
    const res = await controller.reserve({
      departureId: 8,
      seats: 2,
      name: 'Rohan Mehta',
      phone: '+919999999999',
      riderMode: 'solo',
    });

    expect(txMock.reservation.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          reference: 'WTL-R0042',
          amountPerSeat: 44999,
          totalAmount: 89998,
          depositDue: 5000,
        }),
      }),
    );
    expect(res.riderMode).toBe('solo');
  });
});
