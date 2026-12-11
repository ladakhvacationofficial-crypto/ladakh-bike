import {
  Controller, Post, Delete, Param, Get,
  UseInterceptors, UploadedFile,
  BadRequestException, Headers, UnauthorizedException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync, unlinkSync, readdirSync, writeFileSync } from 'fs';
import { createClient } from '@supabase/supabase-js';

const SECRET = process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret';

function guard(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try { require('jsonwebtoken').verify(token, SECRET); }
  catch { throw new UnauthorizedException('Invalid token'); }
}

// Storage backend: Supabase in production (persistent), local disk in dev.
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY;
const BUCKET = process.env.SUPABASE_BUCKET || 'uploads';
const USE_SUPABASE = !!(SUPABASE_URL && SUPABASE_KEY);
const supabase = USE_SUPABASE ? createClient(SUPABASE_URL!, SUPABASE_KEY!) : null;

const IS_PROD = process.env.NODE_ENV === 'production';
const UPLOAD_DIR = join(process.cwd(), 'uploads');
// A trailing slash on PUBLIC_URL would yield "…//uploads/x.png". The localhost
// default is a dev-only convenience — in production PUBLIC_URL must be set.
const PUBLIC_BASE = (process.env.PUBLIC_URL || 'http://localhost:3001').replace(/\/+$/, '');

// Say so at boot rather than silently writing localhost URLs into the database.
// Render's filesystem is ephemeral, so a production disk fallback both loses the
// files on redeploy AND hands the browser URLs that can never resolve — and the
// admin UI persists those URLs onto the package record permanently.
if (IS_PROD && !USE_SUPABASE) {
  console.error(
    '[upload] CONFIG ERROR: NODE_ENV=production but SUPABASE_URL / SUPABASE_SERVICE_KEY ' +
      'are unset. Image uploads will be rejected. Set them in the Render dashboard.',
  );
}

@Controller('upload')
export class UploadController {
  @Post('image')
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(), // keep the buffer; we route it to Supabase or disk
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.startsWith('image/'))
        return cb(new BadRequestException('Images only') as any, false);
      cb(null, true);
    },
    limits: { fileSize: 5 * 1024 * 1024 },
  }))
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Headers('authorization') auth: string,
  ) {
    guard(auth);
    if (!file) throw new BadRequestException('No file uploaded');
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`;

    if (USE_SUPABASE && supabase) {
      const { error } = await supabase.storage.from(BUCKET).upload(filename, file.buffer, {
        contentType: file.mimetype, upsert: false,
      });
      if (error) throw new BadRequestException(`Storage upload failed: ${error.message}`);
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(filename);
      return { filename, url: data.publicUrl, fullUrl: data.publicUrl, size: file.size, storage: 'supabase' };
    }

    // Local disk fallback (development only — see the boot-time check above).
    if (IS_PROD) {
      // 503, not 400 — the request is fine, the server is misconfigured.
      throw new ServiceUnavailableException(
        'Image storage is not configured on the server (SUPABASE_URL / SUPABASE_SERVICE_KEY ' +
          'missing). Refusing the upload rather than saving to an ephemeral disk under a URL ' +
          'that will never resolve.',
      );
    }
    if (!existsSync(UPLOAD_DIR)) mkdirSync(UPLOAD_DIR, { recursive: true });
    writeFileSync(join(UPLOAD_DIR, filename), file.buffer);
    return {
      filename,
      url: `/uploads/${filename}`,
      fullUrl: `${PUBLIC_BASE}/uploads/${filename}`,
      size: file.size,
      storage: 'disk',
    };
  }

  @Get('list')
  async listFiles(@Headers('authorization') auth: string) {
    guard(auth);
    if (USE_SUPABASE && supabase) {
      const { data, error } = await supabase.storage.from(BUCKET).list('', { limit: 200, sortBy: { column: 'created_at', order: 'desc' } });
      if (error) return { files: [], error: error.message };
      const files = (data || []).filter((f) => f.name).map((f) => ({
        name: f.name,
        url: supabase.storage.from(BUCKET).getPublicUrl(f.name).data.publicUrl,
      }));
      return { files, count: files.length, storage: 'supabase' };
    }
    if (!existsSync(UPLOAD_DIR)) return { files: [], dir: UPLOAD_DIR };
    const files = readdirSync(UPLOAD_DIR)
      .filter((f) => !f.startsWith('.')) // skip .gitkeep and other dotfiles
      .map((f) => ({ name: f, url: `${PUBLIC_BASE}/uploads/${f}` }));
    return { files, dir: UPLOAD_DIR, count: files.length, storage: 'disk' };
  }

  @Delete(':filename')
  async deleteFile(@Param('filename') filename: string, @Headers('authorization') auth: string) {
    guard(auth);
    if (filename.includes('/') || filename.includes('..'))
      throw new BadRequestException('Invalid filename');
    if (USE_SUPABASE && supabase) {
      await supabase.storage.from(BUCKET).remove([filename]);
      return { success: true };
    }
    const p = join(UPLOAD_DIR, filename);
    if (existsSync(p)) unlinkSync(p);
    return { success: true };
  }
}
