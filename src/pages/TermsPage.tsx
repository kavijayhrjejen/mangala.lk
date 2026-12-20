import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const TERMS_CONTENT = {
  en: {
    title: 'Terms & Conditions',
    updated: 'Last updated: December 2026',
    intro:
      'By creating an account or browsing proposals on this platform, you agree to abide by the following respectful, lawful community standards.',
    sections: [
      {
        heading: '1. Eligibility & Genuine Marriage Intent',
        body: 'Members must be at least 18 years of age and legally eligible to marry under Sri Lankan law. Profiles must represent genuine matrimonial intentions. Casual dating, commercial solicitation, or impersonation is strictly prohibited.',
      },
      {
        heading: '2. Accurate Information & Content Conduct',
        body: 'You are responsible for ensuring your age, district, education, profession, and contact details are truthful. Do not include your real name or phone number inside the public bio text if you wish to preserve full Profile ID anonymity. Profiles reported for fake information, scams, or already being married may be suspended without notice.',
      },
      {
        heading: '3. Paid Membership Packages & Boost Add-ons',
        body: 'Silver, Gold, and 7-Day Featured Boost upgrades are activated manually following verification of your Sri Lankan bank transfer slip via our official WhatsApp number. Packages are valid for the stated duration and contact unlock quota. Activated digital membership credits are non-refundable once contact unlocks have been used.',
      },
      {
        heading: '4. Member Verification & Due Diligence',
        body: 'A "Verified" badge indicates our team performed a basic profile authenticity check. However, members and families remain solely responsible for conducting their own independent personal and background due diligence before proceeding with any marriage commitment.',
      },
      {
        heading: '5. Account Suspension & Safety',
        body: 'We reserve the right to review reported profiles and suspend accounts that violate member safety, attempt financial fraud, or misuse unlocked contact information.',
      },
    ],
  },
  si: {
    title: 'නියම සහ කොන්දේසි',
    updated: 'අවසන් යාවත්කාලීනය: 2026 දෙසැම්බර්',
    intro:
      'මෙම වේදිකාවේ ගිණුමක් සෑදීමෙන් හෝ මංගල යෝජනා පිරික්සීමෙන් ඔබ පහත සඳහන් නියම සහ කොන්දේසි වලට එකඟ වේ.',
    sections: [
      {
        heading: '1. සුදුසුකම් සහ සැබෑ විවාහ අරමුණ',
        body: 'සාමාජිකයන් වයස අවුරුදු 18ට වැඩි විය යුතු අතර ශ්‍රී ලංකා නීතිය අනුව විවාහ වීමට නීත්‍යානුකූලව සුදුසු විය යුතුය. සැබෑ මංගල යෝජනා අරමුණු සඳහා පමණක් මෙම සේවාව භාවිතා කළ යුතුය.',
      },
      {
        heading: '2. සත්‍ය තොරතුරු සහ විනීත භාවිතය',
        body: 'ඔබ ලබාදෙන වයස, දිස්ත්‍රික්කය, අධ්‍යාපනය සහ වෘත්තීය තොරතුරු සත්‍ය විය යුතුය. ව්‍යාජ තොරතුරු, මුදල් වංචා හෝ විවාහක බව වසන් කිරීම පිළිබඳ පැමිණිලි ලැබුණහොත් ගිණුම වහාම අත්හිටුවනු ලැබේ.',
      },
      {
        heading: '3. ගෙවීම් පැකේජ සහ Boost සේවාවන්',
        body: 'Silver, Gold සහ දින 7 විශේෂ Boost පැකේජ, බැංකු තැන්පතු රිසිට්පත WhatsApp හරහා තහවුරු කිරීමෙන් පසු සක්‍රිය කෙරේ. සක්‍රිය කළ පසු භාවිතා කළ පැකේජ ගාස්තු ආපසු ගෙවනු නොලැබේ.',
      },
      {
        heading: '4. පෞද්ගලික විමර්ශනය',
        body: '"තහවුරු කළ" සලකුණ මූලික පරීක්ෂාවක් දක්වන නමුත්, විවාහ තීරණයකට පෙර පෞද්ගලිකව තොරතුරු තහවුරු කරගැනීම සාමාජිකයින්ගේ වගකීමකි.',
      },
      {
        heading: '5. ආරක්ෂාව සහ ගිණුම් අත්හිටුවීම',
        body: 'අනෙකුත් සාමාජිකයින්ගේ රහස්‍යතාව හෝ ආරක්ෂාව උල්ලංඝනය කරන ඕනෑම ගිණුමක් අත්හිටුවීමේ අයිතිය අප සතුය.',
      },
    ],
  },
  ta: {
    title: 'விதிமுறைகள் & நிபந்தனைகள்',
    updated: 'கடைசியாகப் புதுப்பிக்கப்பட்டது: டிசம்பர் 2026',
    intro:
      'இந்தத் தளத்தில் கணக்கை உருவாக்குவதன் மூலம் அல்லது வரன்களைப் பார்ப்பதன் மூலம், கீழ்க்கண்ட விதிமுறைகளுக்கு நீங்கள் உடன்படுகிறீர்கள்.',
    sections: [
      {
        heading: '1. தகுதி மற்றும் உண்மையான திருமண நோக்கம்',
        body: 'உறுப்பினர்கள் குறைந்தது 18 வயது நிரம்பியவர்களாகவும், இலங்கைச் சட்டத்தின்படி திருமணம் செய்யத் தகுதியுடையவர்களாகவும் இருக்க வேண்டும். உண்மையான திருமண நோக்கங்களுக்காக மட்டுமே இத்தளத்தைப் பயன்படுத்த வேண்டும்.',
      },
      {
        heading: '2. துல்லியமான தகவல்கள் மற்றும் நடத்தை',
        body: 'வயது, மாவட்டம், கல்வி மற்றும் தொழில் விவரங்கள் உண்மையாக இருக்க வேண்டும். போலித் தகவல், மோசடி அல்லது ஏற்கனவே திருமணமானவர் எனப் புகார் அளிக்கப்பட்டால் கணக்கு இடைநிறுத்தப்படும்.',
      },
      {
        heading: '3. கட்டணத் திட்டங்கள் மற்றும் Boost சேவைகள்',
        body: 'Silver, Gold மற்றும் 7-நாள் சிறப்பு Boost சேவைகள் வங்கிப் பரிமாற்ற ரசீதை WhatsApp மூலம் சரிபார்த்த பிறகு இயக்கப்படும். இயக்கப்பட்ட பின் பயன்படுத்தப்பட்ட சேவைகளுக்குக் கட்டணம் திருப்பித் தரப்படாது.',
      },
      {
        heading: '4. சுயாதீன சரிபார்ப்பு பொறுப்பு',
        body: '"சரிபார்க்கப்பட்டது" என்ற அடையாளம் அடிப்படைச் சரிபார்ப்பைக் குறிக்கும். திருமண முடிவுக்கு முன் சுயாதீனமாக விவரங்களை விசாரித்து உறுதிசெய்வது உறுப்பினர்களின் பொறுப்பாகும்.',
      },
      {
        heading: '5. கணக்கு இடைநிறுத்தம் & பாதுகாப்பு',
        body: 'உறுப்பினர் பாதுகாப்பை மீறும் அல்லது தொடர்பு எண்களைத் தவறாகப் பயன்படுத்தும் கணக்குகளை இடைநிறுத்தும் உரிமை எமக்கு உண்டு.',
      },
    ],
  },
} as const;

export const TermsPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { siteSettings } = useSiteConfig();
  const content = TERMS_CONTENT[lang];

  useDocumentMeta({
    title: `${content.title} — ${siteSettings.siteName}`,
    description: content.intro,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-medium text-[#5E554E] hover:text-[#6B1D2F]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{t.navHome}</span>
      </Link>

      <article className="mt-6 border border-[#E6DFD3] bg-white p-6 sm:p-10">
        <p className="text-xs text-[#8A7F76]">{content.updated}</p>
        <h1 className="font-editorial mt-2 text-3xl font-semibold text-[#1F1A17]">
          {content.title}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#5E554E]">{content.intro}</p>

        <div className="mt-8 space-y-6 border-t border-[#E6DFD3] pt-8">
          {content.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="font-editorial text-lg font-semibold text-[#6B1D2F]">
                {sec.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#1F1A17]">{sec.body}</p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
};
