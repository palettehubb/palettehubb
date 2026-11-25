import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/db';
import Banner from '@/models/Banner';
import { uploadImageToCloudinary, deleteImageFromCloudinary } from '@/lib/cloudinary';
import memoryStore from '@/lib/memoryStore';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
  try {
    const db = await connectToDatabase();
    if (db) {
      const banners = await Banner.find({ isActive: true })
        .sort({ order: 1, createdAt: 1 })
        .lean();
      return NextResponse.json(
        { success: true, banners },
        {
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate',
          },
        }
      );
    }

    return NextResponse.json({
      success: true,
      banners: memoryStore.banners || [],
    });
  } catch (error: unknown) {
    console.error('Error fetching banners:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve banners' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    // Security check: Only verified admin session can create or add banners
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin credentials required.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const images: string[] = Array.isArray(body.images)
      ? body.images
      : body.image
      ? [body.image]
      : [];

    if (images.length === 0) {
      return NextResponse.json(
        { success: false, error: 'At least one banner image is required' },
        { status: 400 }
      );
    }

    const db = await connectToDatabase();
    if (!db) {
      return NextResponse.json(
        { success: false, error: 'Database service is currently unreachable' },
        { status: 503 }
      );
    }

    // Determine current highest order
    const lastBanner = await Banner.findOne().sort({ order: -1 }).select('order').lean();
    let nextOrder = typeof body.order === 'number' ? body.order : (lastBanner?.order ?? -1) + 1;

    const createdBanners = [];

    for (const rawImg of images) {
      if (!rawImg) continue;
      let imageUrl = rawImg;
      if (typeof rawImg === 'string' && rawImg.startsWith('data:image/')) {
        const uploadRes = await uploadImageToCloudinary(rawImg, 'palettehubb/banners');
        imageUrl = uploadRes.secure_url;
      }

      const newBanner = await Banner.create({
        title: body.title ? String(body.title).trim() : '',
        subtitle: body.subtitle ? String(body.subtitle).trim() : '',
        image: imageUrl,
        ctaText: body.ctaText ? String(body.ctaText).trim() : 'See Collections',
        ctaLink: body.ctaLink ? String(body.ctaLink).trim() : '/shop',
        order: nextOrder++,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      });

      const plain = JSON.parse(JSON.stringify(newBanner));
      createdBanners.push(plain);
    }

    try {
      memoryStore.banners = [...createdBanners, ...(memoryStore.banners || [])];
    } catch {}

    return NextResponse.json(
      {
        success: true,
        banner: createdBanners[0],
        banners: createdBanners,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Error creating banner:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create banner' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin credentials required.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const db = await connectToDatabase();
    if (!db) {
      return NextResponse.json({ success: false, error: 'Database unreachable' }, { status: 503 });
    }

    // Batch reorder support: { reorder: [{ id: '...', order: 0 }, { id: '...', order: 1 }] }
    if (Array.isArray(body.reorder)) {
      const updates = body.reorder.map((item: { id: string; order: number }) =>
        Banner.findByIdAndUpdate(item.id, { $set: { order: item.order } })
      );
      await Promise.all(updates);

      const allBanners = await Banner.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean();
      try {
        memoryStore.banners = JSON.parse(JSON.stringify(allBanners));
      } catch {}

      return NextResponse.json({ success: true, banners: allBanners });
    }

    // Single banner update
    const { id, title, subtitle, ctaText, ctaLink, order, isActive, image } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Banner ID required' }, { status: 400 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updates: any = {};
    if (title !== undefined) updates.title = String(title).trim();
    if (subtitle !== undefined) updates.subtitle = String(subtitle).trim();
    if (ctaText !== undefined) updates.ctaText = String(ctaText).trim();
    if (ctaLink !== undefined) updates.ctaLink = String(ctaLink).trim();
    if (order !== undefined) updates.order = Number(order);
    if (isActive !== undefined) updates.isActive = Boolean(isActive);

    if (image) {
      if (typeof image === 'string' && image.startsWith('data:image/')) {
        const uploadRes = await uploadImageToCloudinary(image, 'palettehubb/banners');
        updates.image = uploadRes.secure_url;
      } else {
        updates.image = image;
      }
    }

    const updated = await Banner.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Banner not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, banner: updated });
  } catch (error: unknown) {
    console.error('Error updating banner:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update banner' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin credentials required.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Banner ID required' }, { status: 400 });
    }

    const db = await connectToDatabase();
    if (!db) {
      return NextResponse.json({ success: false, error: 'Database unreachable' }, { status: 503 });
    }

    const banner = await Banner.findByIdAndDelete(id).lean();
    if (!banner) {
      return NextResponse.json({ success: false, error: 'Banner not found' }, { status: 404 });
    }

    try {
      memoryStore.banners = (memoryStore.banners || []).filter(
        (b) => b._id?.toString() !== id && b._id !== id
      );
    } catch {}

    if (banner.image && banner.image.includes('cloudinary.com')) {
      deleteImageFromCloudinary(banner.image).catch(() => {});
    }

    return NextResponse.json({ success: true, message: 'Banner deleted successfully' });
  } catch (error: unknown) {
    console.error('Error deleting banner:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete banner' },
      { status: 500 }
    );
  }
}
