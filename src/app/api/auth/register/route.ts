import { NextRequest, NextResponse } from 'next/server';

/**
 * Kullanıcı kaydı
 * POST /api/auth/register
 * Body: { firstName, lastName, email, password }
 * 
 * TODO: Gerçek auth sistemi eklenecek (bcrypt, database, vb.)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, password } = body;

    console.log('🔵 Register API çağrıldı:', email);

    // Validation
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        { error: 'Tüm alanlar gereklidir' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Şifre en az 6 karakter olmalıdır' },
        { status: 400 }
      );
    }

    // Email format kontrolü
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Geçersiz e-posta formatı' },
        { status: 400 }
      );
    }

    // TODO: Database'de email kontrolü
    // const existingUser = await prisma.user.findUnique({
    //   where: { email },
    // });
    //
    // if (existingUser) {
    //   return NextResponse.json(
    //     { error: 'Bu e-posta adresi zaten kullanımda' },
    //     { status: 409 }
    //   );
    // }

    // DEMO: Başarılı kayıt simülasyonu
    // TODO: Gerçek kayıt işlemi
    // const hashedPassword = await bcrypt.hash(password, 10);
    // const user = await prisma.user.create({
    //   data: {
    //     firstName,
    //     lastName,
    //     email,
    //     passwordHash: hashedPassword,
    //   },
    // });

    console.log('✅ Kayıt başarılı:', email);

    return NextResponse.json({
      success: true,
      message: 'Kayıt başarılı! Şimdi giriş yapabilirsiniz.',
    });
  } catch (error) {
    console.error('❌ Register API hatası:', error);
    return NextResponse.json(
      { error: 'Kayıt sırasında bir hata oluştu' },
      { status: 500 }
    );
  }
}