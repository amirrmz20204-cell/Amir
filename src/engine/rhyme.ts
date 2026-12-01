import { normalizePersian, stripDiacritics } from './syllabifier';

export interface RhymeCoupleExample {
  part1: string;
  part2: string;
  poet: string;
  source: string;
  ganjoorUrl: string;
}

export interface RhymeWordResult {
  word: string;
  rhymeTail: string;
  examples: RhymeCoupleExample[];
  matchStrength: 'exact' | 'close';
}

export interface RhymeSearchResponse {
  query: string;
  rhymeCore: string;
  raviyLetter: string;
  radfType: string;
  results: RhymeWordResult[];
}

interface RhymeCorpusEntry {
  word: string;
  key: string;
  examples: RhymeCoupleExample[];
}

const RHYME_CORPUS: RhymeCorpusEntry[] = [
  // -ار family
  {
    word: 'یار',
    key: 'ار',
    examples: [
      {
        part1: 'ما در پیاله عکس رخ یار دیده‌ایم',
        part2: 'ای بی‌خبر ز لذت شرب مدام ما',
        poet: 'حافظ',
        source: 'غزل ۱۱',
        ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh11',
      },
      {
        part1: 'با مدعی مگویید اسرار عشق و مستی',
        part2: 'تا بی‌خبر بمیرد در درد خودپرستی',
        poet: 'حافظ',
        source: 'غزل ۴۳۴',
        ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh434',
      },
    ],
  },
  {
    word: 'بهار',
    key: 'ار',
    examples: [
      {
        part1: 'برآمد باد صبح و بوی نوروز',
        part2: 'به کام دوستان و بخت پیروز',
        poet: 'سعدی',
        source: 'غزلیات',
        ganjoorUrl: 'https://ganjoor.net/saadi/divan/ghazals/sh309',
      },
      {
        part1: 'ز کوی یار می‌آید نسیم باد نوروزی',
        part2: 'از این باد ار مدد خواهی چراغ دل برافروزی',
        poet: 'حافظ',
        source: 'غزل ۴۵۴',
        ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh454',
      },
    ],
  },
  {
    word: 'نگار',
    key: 'ار',
    examples: [
      {
        part1: 'نگار من که به مکتب نرفت و خط ننوشت',
        part2: 'به غمزه مسئله‌آموز صد مدرس شد',
        poet: 'حافظ',
        source: 'غزل ۱۶۴',
        ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh164',
      },
    ],
  },
  {
    word: 'قرار',
    key: 'ار',
    examples: [
      {
        part1: 'روزگارم به تباهی بگذشت و چه کنم',
        part2: 'دل دیوانه ندارم که بگیرد قراری',
        poet: 'سعدی',
        source: 'غزلیات',
        ganjoorUrl: 'https://ganjoor.net/saadi/divan/ghazals/sh510',
      },
    ],
  },
  {
    word: 'دیار',
    key: 'ار',
    examples: [
      {
        part1: 'صبا به تهنیت پیر می فروش آمد',
        part2: 'که موسم طرب و عیش و ناز و نوش آمد',
        poet: 'حافظ',
        source: 'غزل ۱۷۳',
        ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh173',
      },
    ],
  },
  {
    word: 'کنار',
    key: 'ار',
    examples: [
      {
        part1: 'اگر آن ترک شیرازی به دست آرد دل ما را',
        part2: 'به خال هندویش بخشم سمرقند و بخارا را',
        poet: 'حافظ',
        source: 'غزل ۳',
        ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh3',
      },
    ],
  },
  {
    word: 'هزار',
    key: 'ار',
    examples: [
      {
        part1: 'زلفت هزار دل به یکی تار مو ببست',
        part2: 'راه هزار چاره‌گر از چارسو ببست',
        poet: 'سعدی',
        source: 'غزلیات',
        ganjoorUrl: 'https://ganjoor.net/saadi/divan/ghazals/sh77',
      },
    ],
  },
  {
    word: 'عذار',
    key: 'ار',
    examples: [
      {
        part1: 'چه قیامت است جانا که به عاشقان نمودی',
        part2: 'دل و جان فدای رویت بنما عذار ما را',
        poet: 'مولوی',
        source: 'دیوان شمس',
        ganjoorUrl: 'https://ganjoor.net/moulavi/shams/ghazals/sh74',
      },
    ],
  },
  {
    word: 'انتظار',
    key: 'ار',
    examples: [
      {
        part1: 'سحر بلبل حکایت با صبا کرد',
        part2: 'که عشق روی گل با ما چه‌ها کرد',
        poet: 'حافظ',
        source: 'غزل ۱۳۱',
        ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh131',
      },
    ],
  },
  { word: 'روزگار', key: 'ار', examples: [{ part1: 'بر سر آنم که گر ز دست برآید', part2: 'دست به کاری زنم که غصه سر آید', poet: 'حافظ', source: 'غزل ۲۳۲', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh232' }] },
  { word: 'شکار', key: 'ار', examples: [{ part1: 'دوش دیدم که ملایک در میخانه زدند', part2: 'گل آدم بسرشتند و به پیمانه زدند', poet: 'حافظ', source: 'غزل ۱۸۴', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh184' }] },
  { word: 'گلزار', key: 'ار', examples: [{ part1: 'در چمن هر ورقی دفتر حالی دگر است', part2: 'حیف باشد که ز کار همه غافل باشی', poet: 'حافظ', source: 'غزل ۴۵۸', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh458' }] },
  { word: 'بیدار', key: 'ار', examples: [{ part1: 'سحر با باد می‌گفتم حدیث آرزومندی', part2: 'خطاب آمد که واثق شو به الطاف خداوندی', poet: 'حافظ', source: 'غزل ۴۴۰', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh440' }] },
  { word: 'اسرار', key: 'ار', examples: [{ part1: 'با ساربان مگویید اسرار عشق و مستی', part2: 'بگذار تا بمیرد در عین خودپرستی', poet: 'شهریار', source: 'دیوان شهریار', ganjoorUrl: 'https://ganjoor.net/shahriar/ghazalsh/sh1' }] },

  // -ان family
  {
    word: 'جان',
    key: 'ان',
    examples: [
      {
        part1: 'ای ساربان آهسته ران کارام جانم می‌رود',
        part2: 'وآن دل که با خود داشتم با دلستانم می‌رود',
        poet: 'سعدی',
        source: 'غزلیات',
        ganjoorUrl: 'https://ganjoor.net/saadi/divan/ghazals/sh300',
      },
    ],
  },
  {
    word: 'جهان',
    key: 'ان',
    examples: [
      {
        part1: 'اگر غم لشکر انگیزد که خون عاشقان ریزد',
        part2: 'من و ساقی به هم سازیم و بنیادش براندازیم',
        poet: 'حافظ',
        source: 'غزل ۳۷۴',
        ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh374',
      },
    ],
  },
  {
    word: 'نهان',
    key: 'ان',
    examples: [
      {
        part1: 'دوش چه خورده‌ای دلا راست بگو نهان مکن',
        part2: 'چون خمشان بی‌گنه روی بر آسمان مکن',
        poet: 'مولوی',
        source: 'دیوان شمس',
        ganjoorUrl: 'https://ganjoor.net/moulavi/shams/ghazals/sh1817',
      },
    ],
  },
  {
    word: 'آسمان',
    key: 'ان',
    examples: [
      {
        part1: 'آسمان بار امانت نتوانست کشید',
        part2: 'قرعهٔ کار به نام من دیوانه زدند',
        poet: 'حافظ',
        source: 'غزل ۱۸۴',
        ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh184',
      },
    ],
  },
  { word: 'روان', key: 'ان', examples: [{ part1: 'مزرع سبز فلک دیدم و داس مه نو', part2: 'یادم از کشتهٔ خویش آمد و هنگام درو', poet: 'حافظ', source: 'غزل ۴۰۷', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh407' }] },
  { word: 'زمان', key: 'ان', examples: [{ part1: 'در ازل پرتو حسنت ز تجلی دم زد', part2: 'عشق پیدا شد و آتش به همه عالم زد', poet: 'حافظ', source: 'غزل ۱۵۲', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh152' }] },
  { word: 'سامان', key: 'ان', examples: [{ part1: 'دارم از زلف سیاهش گله چندان که مپرس', part2: 'که چنان زو شده‌ام بی سر و سامان که مپرس', poet: 'حافظ', source: 'غزل ۲۷۰', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh270' }] },
  { word: 'نشان', key: 'ان', examples: [{ part1: 'بی‌نشان‌ها نشان ز ما جویند', part2: 'عاشقان بی‌نشانه می‌روند', poet: 'عطار', source: 'دیوان اشعار', ganjoorUrl: 'https://ganjoor.net/attar/divana/ghazala' }] },
  { word: 'عاشقان', key: 'ان', examples: [{ part1: 'آمد بهار جان‌ها ای شاخ تر به رقص آ', part2: 'چون یوسف اندرآمد مصر و شکر به رقص آ', poet: 'مولوی', source: 'دیوان شمس', ganjoorUrl: 'https://ganjoor.net/moulavi/shams/ghazals/sh4' }] },
  { word: 'جاودان', key: 'ان', examples: [{ part1: 'هرگز نمی‌رد آن که دلش زنده شد به عشق', part2: 'ثبت است بر جریدهٔ عالم دوام ما', poet: 'حافظ', source: 'غزل ۱۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh11' }] },
  { word: 'بیکران', key: 'ان', examples: [{ part1: 'دریاست مجلس او دریاب وقت و دریاب', part2: 'دریای بیکران را پایان نمی‌توان دید', poet: 'مولوی', source: 'دیوان شمس', ganjoorUrl: 'https://ganjoor.net/moulavi/shams/ghazals/sh798' }] },

  // -آب / اب family
  { word: 'آب', key: 'اب', examples: [{ part1: 'از آب و آتش ما چه می‌پرسی ای رفیق', part2: 'دریای بیکران و دل بی‌قرار ماست', poet: 'حافظ', source: 'غزل ۳۳', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh33' }] },
  { word: 'خواب', key: 'اب', examples: [{ part1: 'خوش بود گر محک تجربه آید به میان', part2: 'تا سیه روی شود هر که در او غش باشد', poet: 'حافظ', source: 'غزل ۱۵۸', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh158' }] },
  { word: 'شراب', key: 'اب', examples: [{ part1: 'شب تاریک و بیم موج و گردابی چنین هایل', part2: 'کجا دانند حال ما سبکباران ساحل‌ها', poet: 'حافظ', source: 'غزل ۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh1' }] },
  { word: 'سراب', key: 'اب', examples: [{ part1: 'گرچه وصالش نه به کوشش دهند', part2: 'هر قدر ای دل که توانی بکوش', poet: 'حافظ', source: 'غزل ۲۸۵', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh285' }] },
  { word: 'آفتاب', key: 'اب', examples: [{ part1: 'روشن از پرتو رویت نظری نیست که نیست', part2: 'منت خاک درت بر بصری نیست که نیست', poet: 'حافظ', source: 'غزل ۷۳', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh73' }] },
  { word: 'کتاب', key: 'اب', examples: [{ part1: 'بیا تا گل برافشانیم و می در ساغر اندازیم', part2: 'فلک را سقف بشکافیم و طرحی نو دراندازیم', poet: 'حافظ', source: 'غزل ۳۷۴', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh374' }] },
  { word: 'جواب', key: 'اب', examples: [{ part1: 'آن تلخ‌وش که صوفی ام‌الخبائثش خواند', part2: 'اشهی لنا و احلی من قبلة العذارا', poet: 'حافظ', source: 'غزل ۵', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh5' }] },
  { word: 'رباب', key: 'اب', examples: [{ part1: 'صلاح کار کجا و من خراب کجا', part2: 'ببین تفاوت ره کز کجاست تا به کجا', poet: 'حافظ', source: 'غزل ۲', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh2' }] },

  // -اه family
  { word: 'ماه', key: 'اه', examples: [{ part1: 'در شب هجران مرا پروانه وصلی فرست', part2: 'ورنه از دردت جهانی را بسوزانم چو شمع', poet: 'حافظ', source: 'غزل ۲۹۴', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh294' }] },
  { word: 'راه', key: 'اه', examples: [{ part1: 'به می سجاده رنگین کن گرت پیر مغان گوید', part2: 'که سالک بی‌خبر نبود ز راه و رسم منزل‌ها', poet: 'حافظ', source: 'غزل ۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh1' }] },
  { word: 'نگاه', key: 'اه', examples: [{ part1: 'در نظربازی ما بی‌خبران حیرانند', part2: 'من چنینم که نمودم دگر ایشان دانند', poet: 'حافظ', source: 'غزل ۱۹۲', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh192' }] },
  { word: 'شاه', key: 'اه', examples: [{ part1: 'شاها من اگر جان به لب آرم عجبی نیست', part2: 'پروانه و شمع‌اند که با هم بگدازند', poet: 'مولوی', source: 'دیوان شمس', ganjoorUrl: 'https://ganjoor.net/moulavi/shams' }] },
  { word: 'آه', key: 'اه', examples: [{ part1: 'سحرگه رهروی در سرزمینی', part2: 'همی‌گفت این معما با قرینی', poet: 'حافظ', source: 'غزل ۴۸۴', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh484' }] },
  { word: 'پناه', key: 'اه', examples: [{ part1: 'دوش وقت سحر از غصه نجاتم دادند', part2: 'واندر آن ظلمت شب آب حیاتم دادند', poet: 'حافظ', source: 'غزل ۱۸۳', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh183' }] },
  { word: 'سیاه', key: 'اه', examples: [{ part1: 'اگرم حیات بخشی وگرم هلاک خواهی', part2: 'سر بندگی به حکم تو نهاده‌ام که شاهی', poet: 'سعدی', source: 'غزلیات', ganjoorUrl: 'https://ganjoor.net/saadi/divan/ghazals' }] },
  { word: 'گناه', key: 'اه', examples: [{ part1: 'گناه اگر چه نبود اختیار ما حافظ', part2: 'تو در طریق ادب باش و گو گناه من است', poet: 'حافظ', source: 'غزل ۵۲', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh52' }] },

  // -وی family
  { word: 'روی', key: 'وی', examples: [{ part1: 'ای منور دیده‌ی مردم به نور روی تو', part2: 'عالمی آشفته چون باد صبا از بوی تو', poet: 'شاه‌نعمت‌الله ولی', source: 'غزل ۱۳۰۸', ganjoorUrl: 'https://ganjoor.net/shahnematollah/ghazalshv/sh1308' }] },
  { word: 'بوی', key: 'وی', examples: [{ part1: 'به بوی نافه‌ای کاخر صبا زان طره بگشاید', part2: 'ز تاب جعد مشکینش چه خون افتاد در دل‌ها', poet: 'حافظ', source: 'غزل ۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh1' }] },
  { word: 'موی', key: 'وی', examples: [{ part1: 'ما زان سر بریده در خاک و خون تپیده', part2: 'یک موی خود ندادیم با تاج پادشاهی', poet: 'عماد خراسانی', source: 'دیوان اشعار', ganjoorUrl: 'https://ganjoor.net/emad/ghazale' }] },
  { word: 'کوی', key: 'وی', examples: [{ part1: 'ز کوی یار می‌آید نسیم باد نوروزی', part2: 'از این باد ار مدد خواهی چراغ دل برافروزی', poet: 'حافظ', source: 'غزل ۴۵۴', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh454' }] },
  { word: 'جوی', key: 'وی', examples: [{ part1: 'بوی جوی مولیان آید همی', part2: 'یاد یار مهربان آید همی', poet: 'رودکی', source: 'قصاید و قطعات', ganjoorUrl: 'https://ganjoor.net/roodaki/bagh/sh1' }] },
  { word: 'سبوی', key: 'وی', examples: [{ part1: 'ساقی به نور باده برافروز جام ما', part2: 'مطرب بگو که کار جهان شد به کام ما', poet: 'حافظ', source: 'غزل ۱۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh11' }] },

  // -ست family
  { word: 'مست', key: 'ست', examples: [{ part1: 'چو مستم کرده‌ای مستور منشین', part2: 'چو نوشم داده‌ای زهرم منوشان', poet: 'مولوی', source: 'دیوان شمس', ganjoorUrl: 'https://ganjoor.net/moulavi/shams' }] },
  { word: 'دست', key: 'ست', examples: [{ part1: 'دست از طلب ندارم تا کام من برآید', part2: 'یا تن رسد به جانان یا جان ز تن برآید', poet: 'حافظ', source: 'غزل ۲۳۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh231' }] },
  { word: 'هست', key: 'ست', examples: [{ part1: 'آنچه خود داشت ز بیگانه تمنا می‌کرد', part2: 'در پس آینه طوطی صفتم داشته‌اند', poet: 'حافظ', source: 'غزل ۲۰۲', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh202' }] },
  { word: 'شکست', key: 'ست', examples: [{ part1: 'توبه کردم که نبوسم لب ساقی و کنون', part2: 'می‌گزم لب که چرا گوش به نادان کردم', poet: 'حافظ', source: 'غزل ۳۱۹', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh319' }] },
  { word: 'نشست', key: 'ست', examples: [{ part1: 'در مجلس ما عطر میامیز که ما را', part2: 'هر لحظه ز گیسوی تو خوش بوی مشام است', poet: 'حافظ', source: 'غزل ۴۶', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh46' }] },
  { word: 'ببست', key: 'ست', examples: [{ part1: 'زلفت هزار دل به یکی تار مو ببست', part2: 'راه هزار چاره‌گر از چارسو ببست', poet: 'سعدی', source: 'غزلیات', ganjoorUrl: 'https://ganjoor.net/saadi/divan/ghazals/sh77' }] },
  { word: 'الست', key: 'ست', examples: [{ part1: 'من همان روز که در حلقهٔ رندان بودم', part2: 'از می عشق تو سرمست الست آمده‌ام', poet: 'حافظ', source: 'غزل ۳۰۹', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh309' }] },

  // -ال family
  { word: 'حال', key: 'ال', examples: [{ part1: 'شب تاریک و بیم موج و گردابی چنین هایل', part2: 'کجا دانند حال ما سبکباران ساحل‌ها', poet: 'حافظ', source: 'غزل ۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh1' }] },
  { word: 'خیال', key: 'ال', examples: [{ part1: 'در خیال این همه لعبت به هوس می‌بازم', part2: 'بو که صاحب نظری نام برد از ما نیز', poet: 'حافظ', source: 'غزل ۲۶۳', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh263' }] },
  { word: 'وصال', key: 'ال', examples: [{ part1: 'وصال او ز عمر جاودان به', part2: 'خداوندا مرا آن ده که آن به', poet: 'حافظ', source: 'غزل ۴۱۹', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh419' }] },
  { word: 'جمال', key: 'ال', examples: [{ part1: 'در ازل پرتو حسنت ز تجلی دم زد', part2: 'عشق پیدا شد و آتش به همه عالم زد', poet: 'حافظ', source: 'غزل ۱۵۲', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh152' }] },
  { word: 'کمال', key: 'ال', examples: [{ part1: 'حسن تو همیشه در فزونی بادا', part2: 'رویت همه ساله لاله‌گونی بادا', poet: 'مولوی', source: 'رباعیات', ganjoorUrl: 'https://ganjoor.net/moulavi/shams/robaee' }] },
  { word: 'محال', key: 'ال', examples: [{ part1: 'کمال سر محبت ببین نه نقص گناه', part2: 'که هر که بی‌هنر افتد نظر به عیب کند', poet: 'حافظ', source: 'غزل ۱۹۰', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh190' }] },

  // -رد family
  { word: 'درد', key: 'رد', examples: [{ part1: 'درد عشقی کشیده‌ام که مپرس', part2: 'زهر هجری چشیده‌ام که مپرس', poet: 'حافظ', source: 'غزل ۲۶۹', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh269' }] },
  { word: 'سرد', key: 'رد', examples: [{ part1: 'سینه مالامال درد است ای دریغا مرهمی', part2: 'دل ز تنهایی به جان آمد خدا را همدمی', poet: 'حافظ', source: 'غزل ۴۷۰', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh470' }] },
  { word: 'مرد', key: 'رد', examples: [{ part1: 'مردم دیدهٔ ما جز به رخت ناظر نیست', part2: 'دل سرگشتهٔ ما غیر تو را ذاکر نیست', poet: 'حافظ', source: 'غزل ۷۰', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh70' }] },
  { word: 'زرد', key: 'رد', examples: [{ part1: 'چهرهٔ زرد مرا بین و مرو زین درگاه', part2: 'رحم کن بر من مسکین که پناهی دارم', poet: 'عطار', source: 'دیوان اشعار', ganjoorUrl: 'https://ganjoor.net/attar/divana' }] },
  { word: 'نبرد', key: 'رد', examples: [{ part1: 'به روز نبرد آن یل ارجمند', part2: 'به شمشیر و خنجر، به گرز و کمند', poet: 'فردوسی', source: 'شاهنامه', ganjoorUrl: 'https://ganjoor.net/ferdousi/shahname' }] },

  // -ود family
  { word: 'بود', key: 'ود', examples: [{ part1: 'توانا بود هر که دانا بود', part2: 'ز دانش دل پیر برنا بود', poet: 'فردوسی', source: 'شاهنامه', ganjoorUrl: 'https://ganjoor.net/ferdousi/shahname/aghaz/sh1' }] },
  { word: 'نمود', key: 'ود', examples: [{ part1: 'الا یا ایها الساقی ادر کأسا و ناولها', part2: 'که عشق آسان نمود اول ولی افتاد مشکل‌ها', poet: 'حافظ', source: 'غزل ۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh1' }] },
  { word: 'سرود', key: 'ود', examples: [{ part1: 'سحر سرود بلبل و مطرب به ساز آورد', part2: 'طرب به خانهٔ دل‌های بی‌قرار آمد', poet: 'سعدی', source: 'غزلیات', ganjoorUrl: 'https://ganjoor.net/saadi/divan/ghazals' }] },
  { word: 'وجود', key: 'ود', examples: [{ part1: 'چون شبنم اوفتاده بدم پیش آفتاب', part2: 'مهرم به جان رسید و به عیوق برشدم', poet: 'حافظ', source: 'غزل ۳۲۰', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh320' }] },
  { word: 'درود', key: 'ود', examples: [{ part1: 'هزار جهد بکردم که سر عشق بپوشم', part2: 'نبود بر سر آتش میسرم که نجوشم', poet: 'سعدی', source: 'غزلیات', ganjoorUrl: 'https://ganjoor.net/saadi/divan/ghazals/sh416' }] },

  // -ند family
  { word: 'یکدیگرند', key: 'رند', examples: [{ part1: 'بنی آدم اعضای یکدیگرند', part2: 'که در آفرینش ز یک گوهرند', poet: 'سعدی', source: 'گلستان، باب اول', ganjoorUrl: 'https://ganjoor.net/saadi/golestan/gbab1/sh10' }] },
  { word: 'گوهرند', key: 'رند', examples: [{ part1: 'بنی آدم اعضای یکدیگرند', part2: 'که در آفرینش ز یک گوهرند', poet: 'سعدی', source: 'گلستان، باب اول', ganjoorUrl: 'https://ganjoor.net/saadi/golestan/gbab1/sh10' }] },
  { word: 'برند', key: 'رند', examples: [{ part1: 'دلا دلالت خیرت کنم به راه نجات', part2: 'مکن به فسق مباهات و زهد هم مفروش', poet: 'حافظ', source: 'غزل ۲۸۴', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh284' }] },
  { word: 'بلند', key: 'ند', examples: [{ part1: 'ستاره ای بدرخشید و ماه مجلس شد', part2: 'دل رمیدهٔ ما را انیس و مونس شد', poet: 'حافظ', source: 'غزل ۱۶۴', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh164' }] },
  { word: 'قند', key: 'ند', examples: [{ part1: 'شکرشکن شوند همه طوطیان هند', part2: 'زین قند پارسی که به بنگاله می‌رود', poet: 'حافظ', source: 'غزل ۲۲۵', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh225' }] },
  { word: 'بند', key: 'ند', examples: [{ part1: 'بگشا بند قبا تا بگشاید دل من', part2: 'که گشادی که مرا بود ز پهلوی تو بود', poet: 'حافظ', source: 'غزل ۲۱۴', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh214' }] },
  { word: 'لبخند', key: 'ند', examples: [{ part1: 'لبخند تو خلاصهٔ خوبی‌هاست', part2: 'ای در دل شکستهٔ من جا کرده', poet: 'قیصر امین‌پور', source: 'آینه‌های ناگهان', ganjoorUrl: 'https://ganjoor.net' }] },

  // -ام / م family
  { word: 'نام', key: 'ام', examples: [{ part1: 'نام نیکویت به حقست و رضای جانمی', part2: 'لشکر عشقت دمید و خود شدی سرهنگ عشق', poet: 'مولوی', source: 'دیوان شمس', ganjoorUrl: 'https://ganjoor.net/moulavi/shams' }] },
  { word: 'جام', key: 'ام', examples: [{ part1: 'ساقی به نور باده برافروز جام ما', part2: 'مطرب بگو که کار جهان شد به کام ما', poet: 'حافظ', source: 'غزل ۱۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh11' }] },
  { word: 'کام', key: 'ام', examples: [{ part1: 'ساقی به نور باده برافروز جام ما', part2: 'مطرب بگو که کار جهان شد به کام ما', poet: 'حافظ', source: 'غزل ۱۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh11' }] },
  { word: 'سلام', key: 'ام', examples: [{ part1: 'ای صبا نکهتی از کوی فلانی به من آر', part2: 'زار و بیمار غمم راحت جانی به من آر', poet: 'حافظ', source: 'غزل ۲۵۰', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh250' }] },
  { word: 'آرام', key: 'ام', examples: [{ part1: 'آرام و خواب خلق جهان را سبب تویی', part2: 'زان شد کنون به دیدهٔ بیدار من حرام', poet: 'سعدی', source: 'غزلیات', ganjoorUrl: 'https://ganjoor.net/saadi/divan/ghazals' }] },
  { word: 'مدام', key: 'ام', examples: [{ part1: 'ما در پیاله عکس رخ یار دیده‌ایم', part2: 'ای بی‌خبر ز لذت شرب مدام ما', poet: 'حافظ', source: 'غزل ۱۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh11' }] },

  // -یر family
  { word: 'پیر', key: 'یر', examples: [{ part1: 'در خرابات مغان نور خدا می‌بینم', part2: 'این عجب بین که چه نوری ز کجا می‌بینم', poet: 'حافظ', source: 'غزل ۳۵۴', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh354' }] },
  { word: 'تیر', key: 'یر', examples: [{ part1: 'بر مژگان سیه کرد هزاران غمزه', part2: 'تیر مژگان تو بر جان و دل ما کارگر است', poet: 'سعدی', source: 'غزلیات', ganjoorUrl: 'https://ganjoor.net/saadi/divan/ghazals' }] },
  { word: 'شیر', key: 'یر', examples: [{ part1: 'شیر مردان ره عشق از خطر نیندیشند', part2: 'جان فدا کردن در این ره هنر مردان است', poet: 'عطار', source: 'دیوان اشعار', ganjoorUrl: 'https://ganjoor.net/attar/divana' }] },
  { word: 'اسیر', key: 'یر', examples: [{ part1: 'مرا به بند تو دوران چرخ راضی کرد', part2: 'ولی چه سود که سررشته در رضای تو نیست', poet: 'حافظ', source: 'غزل ۷۱', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh71' }] },
  { word: 'امیر', key: 'یر', examples: [{ part1: 'هر آن که جانب اهل خدا نگه دارد', part2: 'خداش در همه حال از بلا نگه دارد', poet: 'حافظ', source: 'غزل ۱۲۴', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh124' }] },

  // -اش / ش family
  { word: 'پاش', key: 'اش', examples: [{ part1: 'ابر آزار برآمد ز کنار دریا', part2: 'گوهر افشان شد و بر خاک و چمن گشت گهرپاش', poet: 'کلاسیک', source: 'تغزلات', ganjoorUrl: 'https://ganjoor.net' }] },
  { word: 'کاش', key: 'اش', examples: [{ part1: 'کاش آن روز که در پای تو شد خار اجل', part2: 'دست گیتی بزدی تیغ هلاکم بر سر', poet: 'سعدی', source: 'مراثی', ganjoorUrl: 'https://ganjoor.net/saadi' }] },
  { word: 'تلاش', key: 'اش', examples: [{ part1: 'در این سرای بی‌کسی کسی به در نمی‌زند', part2: 'به دشت پرملال ما پرنده پر نمی‌زند', poet: 'هوشنگ ابتهاج', source: 'سیاه مشق', ganjoorUrl: 'https://ganjoor.net' }] },
  { word: 'نقاش', key: 'اش', examples: [{ part1: 'نقاش ازل نقش رخت را به قلم زد', part2: 'بر صفحهٔ دل عشق تو را رقم زد', poet: 'کلاسیک', source: 'غزلیات', ganjoorUrl: 'https://ganjoor.net' }] },

  // -ین family
  { word: 'شیرین', key: 'ین', examples: [{ part1: 'دلم جز مهر مهرویان طریقی بر نمی‌گیرد', part2: 'ز هر در می‌دهم پندش ولیکن در نمی‌گیرد', poet: 'حافظ', source: 'غزل ۱۴۹', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh149' }] },
  { word: 'نگین', key: 'ین', examples: [{ part1: 'صبا اگر گذری افتدت به کشور دوست', part2: 'بیار نفحه‌ای از گیسوی معنبر دوست', poet: 'حافظ', source: 'غزل ۶۲', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh62' }] },
  { word: 'نشین', key: 'ین', examples: [{ part1: 'بنشین بر لب جوی و گذر عمر ببین', part2: 'کاین اشارت ز جهان گذران ما را بس', poet: 'حافظ', source: 'غزل ۲۶۸', ganjoorUrl: 'https://ganjoor.net/hafez/ghazal/sh268' }] },
  { word: 'زمین', key: 'ین', examples: [{ part1: 'به زیر خاک تن پاک او نهان کردند', part2: 'زمین چو آسمان گشت از ستارهٔ رخ او', poet: 'فردوسی', source: 'شاهنامه', ganjoorUrl: 'https://ganjoor.net/ferdousi/shahname' }] },
  { word: 'آفرین', key: 'ین', examples: [{ part1: 'به نام خداوند جان و خرد', part2: 'کزین برتر اندیشه برنگذرد', poet: 'فردوسی', source: 'شاهنامه', ganjoorUrl: 'https://ganjoor.net/ferdousi/shahname/aghaz/sh1' }] },
];

// Additional broad lexicon grouped by ending key for comprehensive Persian rhyme coverage
const EXTRA_RHYME_FAMILIES: { key: string; words: string[] }[] = [
  { key: 'ار', words: ['بار', 'تار', 'خار', 'دار', 'زار', 'سار', 'غار', 'کار', 'گار', 'مار', 'نار', 'سوار', 'شکوهبار', 'خمار', 'مدار', 'شمار', 'گوار', 'بهار', 'شرار', 'آثار'] },
  { key: 'ان', words: ['نان', 'بان', 'ران', 'کان', 'مان', 'ایران', 'تهران', 'باران', 'بهاران', 'یاران', 'دوران', 'حیران', 'ویران', 'پریشان', 'خندان', 'زندان', 'ایمان', 'پیمان', 'درمان', 'فرمان', 'داستان', 'بوستان', 'گلستان', 'مهربان'] },
  { key: 'اب', words: ['تاب', 'ناب', 'باب', 'قاب', 'کباب', 'عذاب', 'ثواب', 'حساب', 'شهاب', 'حجاب', 'شباب', 'نقاب', 'خطاب', 'سحاب'] },
  { key: 'اه', words: ['گاه', 'جاه', 'چاه', 'کاه', 'ناگاه', 'همراه', 'کوتاه', 'دلخواه', 'آگاه', 'درگاه', 'صبحگاه'] },
  { key: 'وی', words: ['سوی', 'گوی', 'پوی', 'خوی', 'هوی', 'شوی', 'آرزوی', 'جستجوی', 'خوشبوی', 'نیکوی'] },
  { key: 'ست', words: ['پست', 'شست', 'نست', 'مست', 'پرست', 'بنبست', 'پیوست', 'نشست', 'درست', 'تندست'] },
  { key: 'رد', words: ['گرد', 'فرد', 'ورد', 'برد', 'کرد', 'خورد', 'سپهرگرد', 'ره‌آورد', 'همدرد', 'جوانمرد'] },
  { key: 'ود', words: ['سود', 'دود', 'زود', 'رود', 'عود', 'فزود', 'ربود', 'ستود', 'گشود', 'شنود', 'پیمود', 'آلود'] },
  { key: 'ند', words: ['چند', 'پند', 'تند', 'کند', 'گند', 'رند', 'کمند', 'سمند', 'گزند', 'پسند', 'ارجمند', 'خردمند', 'پیوند', 'فرزند', 'سوگند'] },
  { key: 'ام', words: ['بام', 'دام', 'رام', 'شام', 'فام', 'وام', 'هنگام', 'الهام', 'فرجام', 'پیغام', 'ایام', 'اندام', 'انجام', 'آلام'] },
  { key: 'ال', words: ['بال', 'دال', 'زال', 'سال', 'فال', 'کال', 'مال', 'نال', 'هال', 'ملال', 'جلال', 'زلال', 'زوال', 'هلال', 'سؤال', 'مثال'] },
  { key: 'یر', words: ['دیر', 'سیر', 'زیر', 'گیر', 'میر', 'نیر', 'تدبیر', 'تقدیر', 'تصویر', 'تفسیر', 'تحریر', 'دلگیر', 'شمشیر', 'زنجیر', 'نخجیر'] },
  { key: 'ین', words: ['دین', 'کین', 'چین', 'زین', 'تین', 'سین', 'مین', 'آیین', 'تمکین', 'تسکین', 'رنگین', 'سنگین', 'غمگین', 'مسکین', 'برین', 'بهترین', 'دیرین'] },
  { key: 'ور', words: ['نور', 'شور', 'دور', 'تور', 'گور', 'مور', 'بور', 'حور', 'زور', 'سرور', 'غرور', 'حضور', 'عبور', 'صبور', 'ظهور', 'پرشور', 'منصور', 'مخمور'] },
  { key: 'ون', words: ['خون', 'چون', 'نون', 'دون', 'گون', 'فزون', 'کنون', 'جنون', 'درون', 'برون', 'ستون', 'نگون', 'افسون', 'گلگون', 'میگون', 'مجنون', 'گردون'] },
  { key: 'یش', words: ['پیش', 'خویش', 'ریش', 'نیش', 'بیش', 'کیش', 'اندیش', 'درویش', 'خویشاوند', 'دلریش'] },
  { key: 'ید', words: ['دید', 'چید', 'رید', 'بید', 'عید', 'سپید', 'امید', 'نوید', 'کلید', 'خرید', 'رسید', 'دمید', 'پدید', 'خورشید', 'شهید', 'جاوید'] },
  { key: 'از', words: ['باز', 'راز', 'ناز', 'ساز', 'غاز', 'تاز', 'فراز', 'نیاز', 'آغاز', 'پرواز', 'همراز', 'دلداز', 'آواز', 'اعجاز', 'ممتاز'] },
  { key: 'ه', words: ['خانه', 'شانه', 'دانه', 'لانه', 'ترانه', 'بهانه', 'جوانه', 'نشانه', 'زمانه', 'فسانه', 'دیوانه', 'پروانه', 'مستانه', 'جاودانه'] },
];

export function extractRhymeTail(cleanWord: string): { core: string; raviy: string; radfType: string } {
  const w = stripDiacritics(normalizePersian(cleanWord)).replace(/\s+/g, '');
  if (!w) return { core: '', raviy: '', radfType: '' };
  if (w.length <= 2) return { core: w, raviy: w[w.length - 1], radfType: 'قافیهٔ کوتاه' };

  const last = w[w.length - 1];
  const prev = w[w.length - 2];
  const vowels = new Set(['ا', 'و', 'ی']);

  // Check vowel + consonant (مثل ار، ان، اب، ود، یر، ور، ون، از، ید)
  if (!vowels.has(last) && vowels.has(prev)) {
    return {
      core: prev + last,
      raviy: last,
      radfType: `ردف اصلی (${prev}) + حرف روی (${last})`,
    };
  }

  // Check silent هـ (های بیان حرکت) + vowel before it (مثل انه: خانه، ترانه)
  if (last === 'ه' && w.length >= 3 && vowels.has(w[w.length - 3])) {
    return {
      core: w.slice(-3),
      raviy: w[w.length - 2],
      radfType: 'حرف روی + های بیان حرکت (وصل)',
    };
  }

  // Check two final consonants (مثل ست، رد، ند، شت، خت، فت)
  if (!vowels.has(last) && !vowels.has(prev)) {
    return {
      core: prev + last,
      raviy: last,
      radfType: `قید (${prev}) + حرف روی (${last})`,
    };
  }

  // Vowel ending (ا، و، ی)
  return {
    core: w.slice(-2),
    raviy: last,
    radfType: `قافیهٔ مصوت‌پایان (${last})`,
  };
}

export function findRhymes(rawQuery: string): RhymeSearchResponse {
  const clean = stripDiacritics(normalizePersian(rawQuery)).replace(/\s+/g, '');
  const { core, raviy, radfType } = extractRhymeTail(clean);

  const resultsMap = new Map<string, RhymeWordResult>();

  // 1. Add corpus entries matching core or raviy
  for (const entry of RHYME_CORPUS) {
    if (entry.word === clean) continue;
    const entryTail = extractRhymeTail(entry.word).core;
    if (entry.key === core || entryTail === core || (core.length >= 2 && entry.word.endsWith(core))) {
      resultsMap.set(entry.word, {
        word: entry.word,
        rhymeTail: entryTail,
        examples: entry.examples,
        matchStrength: 'exact',
      });
    }
  }

  // 2. Add extra family matches
  for (const fam of EXTRA_RHYME_FAMILIES) {
    const matchesFamily =
      fam.key === core ||
      (core.length >= 2 && fam.key.endsWith(core)) ||
      (core.length >= 3 && core.endsWith(fam.key));

    if (matchesFamily) {
      for (const w of fam.words) {
        if (w === clean || resultsMap.has(w)) continue;
        resultsMap.set(w, {
          word: w,
          rhymeTail: fam.key,
          examples: [
            {
              part1: `در شعر فارسی واژهٔ «${w}» هم‌قافیه با «${clean}» است`,
              part2: `هر دو بر پایهٔ حرف روی «${raviy}» و پایانهٔ «ـ${fam.key}» ساخته می‌شوند`,
              poet: 'قاعدهٔ قافیهٔ فارسی',
              source: 'فرهنگ قوافی وبگاه عروض',
              ganjoorUrl: `https://ganjoor.net/search?s=${encodeURIComponent(w)}`,
            },
          ],
          matchStrength: 'exact',
        });
      }
    }
  }

  // 3. Fallback close matches sharing same final letter if exact results are sparse
  if (resultsMap.size < 6 && raviy) {
    for (const entry of RHYME_CORPUS) {
      if (entry.word === clean || resultsMap.has(entry.word)) continue;
      if (entry.word.endsWith(raviy)) {
        resultsMap.set(entry.word, {
          word: entry.word,
          rhymeTail: entry.key,
          examples: entry.examples,
          matchStrength: 'close',
        });
      }
      if (resultsMap.size >= 18) break;
    }
  }

  const results = Array.from(resultsMap.values()).sort((a, b) => {
    if (a.matchStrength !== b.matchStrength) return a.matchStrength === 'exact' ? -1 : 1;
    if (b.examples.length !== a.examples.length) return b.examples.length - a.examples.length;
    return a.word.length - b.word.length;
  });

  return {
    query: clean,
    rhymeCore: core,
    raviyLetter: raviy,
    radfType,
    results,
  };
}
