// src/lib/validations/checkout.ts
import { z } from 'zod';

// Ödeme formu validation schema
export const checkoutSchema = z.object({
  // Müşteri Bilgileri
  customerName: z
    .string()
    .min(3, 'Ad Soyad en az 3 karakter olmalıdır')
    .max(100, 'Ad Soyad en fazla 100 karakter olabilir')
    .regex(/^[a-zA-ZğüşıöçĞÜŞİÖÇ\s]+$/, 'Ad Soyad sadece harf içermelidir'),
  
  customerEmail: z
    .string()
    .email('Geçerli bir e-posta adresi giriniz')
    .toLowerCase(),
  
  customerPhone: z
    .string()
    .regex(/^[0-9]{10}$/, 'Telefon numarası 10 haneli olmalıdır (5XXXXXXXXX)')
    .transform((val) => val.replace(/\s/g, '')), // Boşlukları temizle
  
  // Adres Bilgileri
  address: z
    .string()
    .min(10, 'Adres en az 10 karakter olmalıdır')
    .max(250, 'Adres en fazla 250 karakter olabilir'),
  
  city: z
    .string()
    .min(2, 'Şehir seçiniz')
    .max(50, 'Şehir adı çok uzun'),
  
  district: z
    .string()
    .min(2, 'İlçe seçiniz')
    .max(50, 'İlçe adı çok uzun'),
  
  zipCode: z
    .string()
    .regex(/^[0-9]{5}$/, 'Posta kodu 5 haneli olmalıdır')
    .optional()
    .or(z.literal('')),
  
  // Notlar (opsiyonel)
  notes: z
    .string()
    .max(500, 'Not en fazla 500 karakter olabilir')
    .optional(),
});

// TypeScript tipi
export type CheckoutFormData = z.infer<typeof checkoutSchema>;

// Türkiye'nin şehirleri
export const CITIES = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Amasya', 'Ankara', 'Antalya',
  'Ardahan', 'Artvin', 'Aydın', 'Balıkesir', 'Bartın', 'Batman', 'Bayburt', 'Bilecik',
  'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum',
  'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir',
  'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari', 'Hatay', 'Iğdır', 'Isparta', 'İstanbul',
  'İzmir', 'Kahramanmaraş', 'Karabük', 'Karaman', 'Kars', 'Kastamonu', 'Kayseri', 'Kilis',
  'Kırıkkale', 'Kırklareli', 'Kırşehir', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa',
  'Mardin', 'Mersin', 'Muğla', 'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Osmaniye', 'Rize',
  'Sakarya', 'Samsun', 'Şanlıurfa', 'Siirt', 'Sinop', 'Sivas', 'Şırnak', 'Tekirdağ',
  'Tokat', 'Trabzon', 'Tunceli', 'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak',
] as const;