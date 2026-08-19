'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'

const BLUE = '#1469FF'
const BONE = '#F5F2ED'
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

function Rs(n: number) { return '₹' + (n || 0).toLocaleString('en-IN') }

const THUMBS = [
  'linear-gradient(160deg,#0d1b2a,#1e3a5f)',
  'linear-gradient(160deg,#1a3a2a,#2d5a3d)',
  'linear-gradient(160deg,#2a1a0d,#5a3a1a)',
  'linear-gradient(160deg,#1a0d2a,#3a1a5a)',
]

export default function BookingClient({ pkg, departures }: { pkg: any, departures: any[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [success, setSuccess] = useState(false)
  
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    travelDate: departures.length > 0 ? departures[0].startDate : '',
    pax: 1,
    notes: ''
  })

  const basePrice = pkg.discountedPrice || pkg.originalPrice
  const bookingAmount = pkg.bookingAmount || 5000
  const gstAmount = Math.round(bookingAmount * form.pax * 0.05)
  const totalAmount = (bookingAmount * form.pax) + gstAmount

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await fetch(`${API}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: pkg.id,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          destination: pkg.title,
          tripType: 'Package Booking',
          message: `Pax: ${form.pax}, Date: ${form.travelDate}\n${form.notes}`,
          status: 'new'
        })
      })
      if (!res.ok) throw new Error('Booking failed')
      setSuccess(true)
    } catch (err) {
      alert('Failed to submit booking. Please try again or contact us on WhatsApp.')
    } finally {
      setBusy(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 pb-12 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-xl border border-gray-100">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-2">Booking Request Received</h2>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Thank you, {form.firstName}! We have received your booking request for <strong>{pkg.title}</strong>. 
            Our team will contact you shortly on WhatsApp to share the UPI details to collect the {Rs(bookingAmount * form.pax)} booking advance and confirm your slots.
          </p>
          <div className="flex flex-col gap-3">
            <a href={`https://wa.me/919419999876?text=${encodeURIComponent(`Hi, I just submitted a booking request for ${pkg.title}.`)}`} 
               target="_blank" rel="noopener noreferrer"
               className="w-full py-3.5 rounded-xl text-white font-bold text-sm bg-green-500 hover:bg-green-600 transition-colors flex items-center justify-center">
              Message us on WhatsApp
            </a>
            <Link href="/" className="w-full py-3.5 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center">
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-20">
      <div className="max-w-6xl mx-auto px-4 lg:px-8">
        <div className="mb-8">
          <Link href={`/packages/${pkg.slug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Package
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          
          {/* Left Column - Form */}
          <div className="flex-1">
            <h1 className="text-3xl lg:text-4xl font-black tracking-tight text-gray-900 mb-2">Checkout</h1>
            <p className="text-gray-500 mb-8">Please provide your details to request a booking for {pkg.title}.</p>
            
            <form id="booking-form" onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 lg:p-8 shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Personal Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">First Name</label>
                  <input required type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all bg-gray-50 focus:bg-white" 
                         value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} placeholder="John" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Last Name</label>
                  <input required type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all bg-gray-50 focus:bg-white" 
                         value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} placeholder="Doe" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Email</label>
                  <input required type="email" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all bg-gray-50 focus:bg-white" 
                         value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="john@example.com" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">WhatsApp Number</label>
                  <input required type="tel" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all bg-gray-50 focus:bg-white" 
                         value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+91 9876543210" />
                </div>
              </div>

              <h2 className="text-xl font-bold text-gray-900 mb-6">Trip Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Number of Travelers</label>
                  <select className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all bg-gray-50 focus:bg-white appearance-none"
                          value={form.pax} onChange={e => setForm({...form, pax: parseInt(e.target.value)})}>
                    {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => <option key={n} value={n}>{n} {n === 1 ? 'Rider' : 'Riders'}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Travel Date</label>
                  {departures.length > 0 ? (
                    <select className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all bg-gray-50 focus:bg-white appearance-none"
                            value={form.travelDate} onChange={e => setForm({...form, travelDate: e.target.value})}>
                      {departures.map(d => (
                        <option key={d.id} value={d.startDate}>{new Date(d.startDate).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric'})}</option>
                      ))}
                    </select>
                  ) : (
                    <input type="date" required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all bg-gray-50 focus:bg-white" 
                           value={form.travelDate} onChange={e => setForm({...form, travelDate: e.target.value})} />
                  )}
                </div>
              </div>
              
              <div className="mb-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Special Requests (Optional)</label>
                <textarea rows={3} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all bg-gray-50 focus:bg-white resize-none" 
                          value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Any dietary requirements, pillion rider details, or bike upgrades?" />
              </div>
            </form>
          </div>

          {/* Right Column - Summary */}
          <aside className="w-full lg:w-96 flex-shrink-0">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Booking Summary</h3>
              
              <div className="flex gap-4 mb-6 pb-6 border-b border-gray-100">
                {pkg.coverImage ? (
                  <img src={pkg.coverImage} className="w-24 h-20 object-cover rounded-xl" alt="Package" />
                ) : (
                  <div className="w-24 h-20 rounded-xl" style={{ background: THUMBS[0] }} />
                )}
                <div>
                  <h4 className="font-bold text-gray-900 leading-tight mb-1">{pkg.title}</h4>
                  <p className="text-xs text-gray-500">{pkg.duration}</p>
                </div>
              </div>

              <div className="space-y-4 text-sm mb-6 pb-6 border-b border-gray-100">
                <div className="flex justify-between text-gray-600">
                  <span>Base Price (x{form.pax})</span>
                  <span className="font-medium text-gray-900">{Rs(basePrice * form.pax)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Required Advance</span>
                  <span className="font-medium text-gray-900">{Rs(bookingAmount * form.pax)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST (5%) on Advance</span>
                  <span className="font-medium text-gray-900">{Rs(gstAmount)}</span>
                </div>
              </div>

              <div className="flex justify-between items-baseline mb-8">
                <span className="font-bold text-gray-900">Total to Pay Now</span>
                <span className="text-2xl font-black text-gray-900">{Rs(totalAmount)}</span>
              </div>

              <button form="booking-form" type="submit" disabled={busy}
                      className="w-full py-4 rounded-xl text-white font-bold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30" 
                      style={{ background: BLUE }}>
                {busy ? 'Processing...' : 'Request Booking'}
              </button>
              <p className="text-[11px] text-gray-400 text-center mt-4">
                By booking, you agree to our Terms & Conditions and Cancellation Policy.
              </p>
            </div>
          </aside>

        </div>
      </div>
    </div>
  )
}
