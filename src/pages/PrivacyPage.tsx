import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const PRIVACY_CONTENT = {
  en: {
    title: 'Privacy Policy',
    updated: 'Last updated: December 2026',
    intro:
      'Your personal dignity and privacy are central to every decision we make. This Privacy Policy explains how your information is collected, protected, and kept anonymous on our Sri Lankan matrimonial platform.',
    sections: [
      {
        heading: '1. Strict Public Anonymity (Profile IDs Only)',
        body: 'Your real full name is never displayed on public proposal cards, search results, filters, profile detail pages, or shared links. Every public profile is identified exclusively by an anonymous Profile ID (for example, MLK-1001). Real names are stored solely for internal verification and customer support inside our restricted operations portal.',
      },
      {
        heading: '2. Photograph Privacy, Blur Lock & Watermarks',
        body: 'Uploaded profile photographs are compressed on your device into lightweight WebP images with a subtle site watermark to discourage unauthorized screenshots. You may toggle your photographs between Public and Private/Blurred at any time. Blurred photographs remain obscured to general visitors and are revealed only to verified paid subscribers who unlock your profile.',
      },
      {
        heading: '3. Contact Number Protection & Voice Introductions',
        body: 'Your telephone number is hidden from public visitors and search engines. It is revealed only when an active Silver or Gold subscriber explicitly uses a contact unlock credit. Optional 15-second voice introductions follow the same privacy control as your photographs.',
      },
      {
        heading: '4. Pausing or Removing Your Profile',
        body: 'You may pause your profile at any time from your profile settings to immediately hide it from public search results without deleting your account. To request complete permanent deletion of your account and media files, contact our official WhatsApp support desk with your Profile ID.',
      },
      {
        heading: '5. Data Storage & Security',
        body: 'Account records, profile details, and encrypted authentication credentials are stored securely using Firebase Authentication, Cloud Firestore, and Firebase Storage under strict role-based security rules. We never sell or rent member phone numbers or personal records to third-party advertisers.',
      },
    ],
  },
  si: {
    title: 'රහස්‍යතා ප්‍රතිපත්තිය',
    updated: 'අවසන් යාවත්කාලීනය: 2026 දෙසැම්බර්',
    intro:
      'ඔබේ පෞද්ගලිකත්වය සහ ගෞරවය සුරැකීම අපගේ ප්‍රමුඛතාවයයි. අපගේ ශ්‍රී ලාංකික මංගල යෝජනා සේවාව තුළ ඔබේ තොරතුරු රැස් කරන සහ ආරක්ෂා කරන ආකාරය මෙහි දැක්වේ.',
    sections: [
      {
        heading: '1. සම්පූර්ණ රහස්‍යභාවය (MLK අංකය පමණි)',
        body: 'ඔබේ සැබෑ නම කිසිවිටෙක පොදු යෝජනා පිටු, සෙවුම් ප්‍රතිඵල හෝ බෙදාගන්නා සබැඳි වල ප්‍රදර්ශනය නොවේ. සෑම යෝජනාවක්ම MLK අංකයකින් පමණක් හඳුන්වනු ලැබේ. සැබෑ නම් අභ්‍යන්තර තහවුරු කිරීම සඳහා පමණක් සුරක්ෂිතව තබාගනී.',
      },
      {
        heading: '2. ඡායාරූප බොඳ කිරීම සහ ජල සලකුණු ආරක්ෂාව',
        body: 'ඔබ උඩුගත කරන ඡායාරූප ස්වයංක්‍රීයව වෙබ් අඩවියේ ජල සලකුණක් සමඟ කුඩා WebP ආකෘතියට සැකසේ. ඕනෑම වේලාවක ඔබට ඡායාරූප ප්‍රසිද්ධ හෝ බොඳ කළ (රහස්‍ය) ලෙස වෙනස් කළ හැකිය.',
      },
      {
        heading: '3. දුරකථන අංක සහ හඬ හඳුන්වාදීම් ආරක්ෂාව',
        body: 'ඔබේ දුරකථන අංකය පොදු නරඹන්නන්ගෙන් සඟවා තබනු ලැබේ. සක්‍රිය Silver හෝ Gold සාමාජිකයෙකු විවෘත කළ විට පමණක් එය දිස්වේ.',
      },
      {
        heading: '4. යෝජනාව තාවකාලිකව සැඟවීම හෝ ඉවත් කිරීම',
        body: 'ඕනෑම අවස්ථාවක ඔබේ ගිණුම් සැකසුම් වලින් යෝජනාව තාවකාලිකව සඟවා තැබිය හැකිය. සම්පූර්ණයෙන්ම ඉවත් කිරීමට ඔබේ MLK අංකය සමඟ අපගේ WhatsApp සහාය අමතන්න.',
      },
      {
        heading: '5. දත්ත ආරක්ෂාව',
        body: 'සියලුම දත්ත Firebase ආරක්ෂක නීති යටතේ සුරක්ෂිතව ගබඩා කරනු ලබන අතර කිසිදු තෙවන පාර්ශවයකට අලෙවි නොකෙරේ.',
      },
    ],
  },
  ta: {
    title: 'தனியுரிமைக் கொள்கை',
    updated: 'கடைசியாகப் புதுப்பிக்கப்பட்டது: டிசம்பர் 2026',
    intro:
      'உங்கள் கண்ணியமும் தனியுரிமையும் எங்கள் முதன்மையான பொறுப்பாகும். இந்தத் தனியுரிமைக் கொள்கை உங்கள் தகவல்கள் எவ்வாறு பாதுகாக்கப்படுகின்றன என்பதை விளக்குகிறது.',
    sections: [
      {
        heading: '1. முழுமையான பொது அடையாள மறைப்பு (MLK எண் மட்டுமே)',
        body: 'உங்கள் உண்மையான முழுப் பெயர் பொது வரன் அட்டைகள், தேடல் முடிவுகள் அல்லது பகிரப்பட்ட இணைப்புகளில் ஒருபோதும் காட்டப்படாது. ஒவ்வொரு சுயவிவரமும் தனித்துவமான MLK எண்ணால் மட்டுமே அடையாளம் காணப்படும்.',
      },
      {
        heading: '2. புகைப்படத் தனியுரிமை மற்றும் நீர்க்குறி (Watermark)',
        body: 'பதிவேற்றப்படும் புகைப்படங்கள் தானாகவே தளத்தின் நீர்க்குறியுடன் WebP வடிவத்திற்குச் சுருக்கப்படும். புகைப்படங்களை பொதுவாகவோ அல்லது மங்கலாகப் பூட்டிய நிலையிலோ எப்போது வேண்டுமானாலும் மாற்றலாம்.',
      },
      {
        heading: '3. தொலைபேசி எண் மற்றும் குரல் அறிமுகப் பாதுகாப்பு',
        body: 'உங்கள் தொலைபேசி எண் பொதுப் பார்வையாளர்களுக்கு மறைக்கப்படும். செயலில் உள்ள Silver அல்லது Gold உறுப்பினர்கள் திறந்த பிறகே அது காண்பிக்கப்படும்.',
      },
      {
        heading: '4. சுயவிவரத்தைத் தற்காலிகமாக மறைத்தல் அல்லது நீக்குதல்',
        body: 'உங்கள் சுயவிவர அமைப்புகளில் இருந்து எந்த நேரத்திலும் உங்கள் வரனைப் பொதுத் தேடலிலிருந்து தற்காலிகமாக மறைக்கலாம். நிரந்தர நீக்கத்திற்கு உங்கள் MLK எண்ணுடன் எங்கள் WhatsApp ஆதரவைத் தொடர்பு கொள்ளவும்.',
      },
      {
        heading: '5. தரவு பாதுகாப்பு',
        body: 'அனைத்து தரவுகளும் கடுமையான Firebase பாதுகாப்பு விதிகளின் கீழ் சேமிக்கப்படுகின்றன. உறுப்பினர் தகவல்கள் ஒருபோதும் மூன்றாம் தரப்பினருக்கு விற்கப்பட மாட்டாது.',
      },
    ],
  },
} as const;

export const PrivacyPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { siteSettings } = useSiteConfig();
  const content = PRIVACY_CONTENT[lang];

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
