import crypto from 'crypto'

// PayTR konfigürasyonu
const PAYTR_CONFIG = {
  merchantId: process.env.PAYTR_MERCHANT_ID!,
  merchantKey: process.env.PAYTR_MERCHANT_KEY!,
  merchantSalt: process.env.PAYTR_MERCHANT_SALT!,
  apiUrl: 'https://www.paytr.com/odeme/api/get/token',
}

// Ödeme isteği tipi
export interface PayTRPaymentRequest {
  orderId: string           // Sipariş numarası
  amount: number           // Toplam tutar (kuruş olarak: 100.50₺ = 10050)
  customerName: string     // Müşteri adı
  customerEmail: string    // Müşteri email
  customerPhone: string    // Müşteri telefon (5551234567 formatında)
  customerAddress: string  // Müşteri adresi
  items: Array<{          // Sepet ürünleri
    name: string
    price: number         // Ürün fiyatı (kuruş olarak)
    quantity: number
  }>
}

// PayTR token oluşturma
export async function createPayTRToken(
  paymentData: PayTRPaymentRequest
): Promise<{ token?: string; error?: string }> {
  try {
    // Sepet içeriğini PayTR formatına çevir
    const basketItems = paymentData.items.map((item) => [
      item.name,
      item.price.toString(),
      item.quantity.toString(),
    ])

    const basket = Buffer.from(JSON.stringify(basketItems)).toString('base64')

    // PayTR için gerekli parametreler
    const merchantOid = paymentData.orderId
    const userBasket = basket
    const userIp = '127.0.0.1' // Gerçek IP'yi request'ten almalısınız
    const emailAddress = paymentData.customerEmail
    const paymentAmount = paymentData.amount.toString() // Kuruş cinsinden
    const currency = 'TL'
    const testMode = process.env.NODE_ENV === 'development' ? '1' : '0'
    const noInstallment = '0' // Taksit yapılabilir
    const maxInstallment = '9' // Maksimum 9 taksit
    const userAddress = paymentData.customerAddress
    const userPhone = paymentData.customerPhone
    const userName = paymentData.customerName

    // Callback URL'leri
    const merchantOkUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/odeme/basarili`
    const merchantFailUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/odeme/basarisiz`

    // Hash token oluşturma (PayTR güvenlik kontrolü)
    const hashStr =
      PAYTR_CONFIG.merchantId +
      userIp +
      merchantOid +
      emailAddress +
      paymentAmount +
      userBasket +
      noInstallment +
      maxInstallment +
      currency +
      testMode +
      PAYTR_CONFIG.merchantSalt

    const paytrToken = crypto
      .createHmac('sha256', PAYTR_CONFIG.merchantKey)
      .update(hashStr)
      .digest('base64')

    // PayTR API'ye gönderilecek data
    const postData = {
      merchant_id: PAYTR_CONFIG.merchantId,
      user_ip: userIp,
      merchant_oid: merchantOid,
      email: emailAddress,
      payment_amount: paymentAmount,
      paytr_token: paytrToken,
      user_basket: userBasket,
      debug_on: testMode,
      no_installment: noInstallment,
      max_installment: maxInstallment,
      user_name: userName,
      user_address: userAddress,
      user_phone: userPhone,
      merchant_ok_url: merchantOkUrl,
      merchant_fail_url: merchantFailUrl,
      timeout_limit: '30',
      currency: currency,
      test_mode: testMode,
      lang: 'tr',
    }

    // PayTR API'ye POST isteği
    const response = await fetch(PAYTR_CONFIG.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(postData as Record<string, string>).toString(),
    })

    const result = await response.json()

    // Hata kontrolü
    if (result.status === 'success') {
      return { token: result.token }
    } else {
      return { error: result.reason || 'Ödeme token oluşturulamadı' }
    }
  } catch (error) {
    console.error('PayTR token hatası:', error)
    return { error: 'Ödeme işlemi başlatılamadı' }
  }
}

// PayTR callback doğrulama (ödeme sonrası gelen veriyi doğrula)
export function verifyPayTRCallback(postData: {
  merchant_oid: string
  status: string
  total_amount: string
  hash: string
}): boolean {
  const { merchant_oid, status, total_amount, hash } = postData

  // Hash kontrolü
  const hashStr =
    merchant_oid +
    PAYTR_CONFIG.merchantSalt +
    status +
    total_amount

  const calculatedHash = crypto
    .createHmac('sha256', PAYTR_CONFIG.merchantKey)
    .update(hashStr)
    .digest('base64')

  return hash === calculatedHash
}

// Ödeme durumu enum
export enum PaymentStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
}

// PayTR iframe URL'sini oluştur
export function getPayTRIframeUrl(token: string): string {
  return `https://www.paytr.com/odeme/guvenli/${token}`
}