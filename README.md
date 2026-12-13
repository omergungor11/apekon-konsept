# Apekon Konsept

[Apekon](https://apekon.com/) sitesinin Next.js App Router ve TypeScript ile yeniden kurulan konsept çalışması.

Altı sayfanın tamamı ayrı rotalarda yer alır: ana sayfa, Apekon Studio, Tamplo, WriterSpec, Gizlilik Politikası ve Kullanım Koşulları. Hedef, masaüstünde (1440×900) ve mobilde (390×844) orijinalle aynı görünüm, hareket ve etkileşimdir:

- Lenis ile yumuşak kaydırma, GSAP ScrollTrigger ile kaydırmaya bağlı animasyonlar ve section geçişleri
- three.js sahneleri: sürüklenebilir orb, ipek yüzey katmanı, arka plan dalgaları, 3D amblem ve HDR ışıklı kafa modeli
- Kaydırmayla açılan başlık efektleri, ürün yığını, sürüklenebilir sektör listesi, kurucu portresi
- Otomatik tur ("Take the tour"), klavye kısayolları, müzik çalar ve sese tepki veren orb
- Özel imleç, mobil menü, erişilebilirlik paneli, cookie banner, sayfa geçiş animasyonları

## Yerelde çalıştırma

```sh
npm ci
npm run dev
```

Tarayıcıda [localhost:3000](http://localhost:3000) adresini açın. Üretim derlemesi için `npm run build`, lint için `npm run lint` çalıştırın.

## Yapı

Orijinal site, DOM'u sınıf adları ve `data-*` özellikleriyle bulup canlandıran bir Vite uygulaması. Birebir sonuç için klon da aynı mimariyi korur:

| Katman | Konum | Açıklama |
|---|---|---|
| Markup | `src/app/**/page.tsx`, `src/components/**` | Orijinal markup JSX'e taşındı; statik server component'ler |
| Stil | `src/app/globals.css`, `src/styles/original/` | Orijinal stylesheet, aynı sırayla |
| Davranış | `src/runtime/**` | Orijinal site kodunun modül modül TypeScript portu (scroll, WebGL, section'lar, arayüz) |
| Köprü | `src/components/RuntimeProvider.tsx`, `src/runtime/core/router.ts` | Runtime'ı bir kez yükler, sayfa yaşam döngüsünü Next router'a bağlar |

Mimari ayrıntıları ve modül haritası `docs/SPEC.md`, `docs/SYMBOLS.md` ve `docs/units/` altında.

## Not

Bu repo bir portfolyo ve öğrenme amaçlı konsept çalışmasıdır; Apekon ile bir bağı yoktur. Marka, metinler, görseller, 3D modeller, müzikler ve MontserratZ yazı tipi Apekon'a ve ilgili hak sahiplerine aittir.
