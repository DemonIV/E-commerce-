import { NextRequest, NextResponse } from 'next/server';

/**
 * Kullanıcı girişi
 * POST /api/auth/login
 * Body: { email: string, password: string }
 * 
 * TODO: Gerçek auth sistemi eklenecek (bcrypt, JWT, vb.)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    console.log('🔵 Login API çağrıldı:', email);

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: 'E-posta ve şifre gereklidir' },
        { status: 400 }
      );
    }

    // DEMO: Basit kontrol (gerçek uygulamada database + bcrypt kullan)
    if (email === 'demo@example.com' && password === 'demo123') {
      const user = {
        id: 'demo-user-id',
        email: 'demo@example.com',
        firstName: 'Demo',
        lastName: 'Kullanıcı',
      };

      console.log('✅ Giriş başarılı:', user.email);

      return NextResponse.json({
        success: true,
        user,
        message: 'Giriş başarılı',
      });
    }

    // TODO: Database'den kullanıcı kontrolü
    // const user = await prisma.user.findUnique({
    //   where: { email },
    // });
    // 
    // if (!user) {
    //   return NextResponse.json(
    //     { error: 'Kullanıcı bulunamadı' },
    //     { status: 404 }
    //   );
    // }
    //
    // const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    // if (!isPasswordValid) {
    //   return NextResponse.json(
    //     { error: 'Şifre hatalı' },
    //     { status: 401 }
    //   );
    // }

    // Geçersiz giriş
    console.log('❌ Giriş başarısız - Geçersiz kimlik');
    return NextResponse.json(
      { error: 'E-posta veya şifre hatalı' },
      { status: 401 }
    );
  } catch (error) {
    console.error('❌ Login API hatası:', error);
    return NextResponse.json(
      { error: 'Giriş sırasında bir hata oluştu' },
      { status: 500 }
    );
  }
}