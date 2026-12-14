// iso | dial | fa | en  — اولین کشور هر پیش‌شماره، کشور پیش‌فرضِ آن پیش‌شماره است (مثلاً +1 ← US)
const RAW = `
ir|98|ایران|Iran
af|93|افغانستان|Afghanistan
iq|964|عراق|Iraq
tr|90|ترکیه|Türkiye
ae|971|امارات|United Arab Emirates
sa|966|عربستان سعودی|Saudi Arabia
qa|974|قطر|Qatar
kw|965|کویت|Kuwait
om|968|عمان|Oman
bh|973|بحرین|Bahrain
az|994|آذربایجان|Azerbaijan
am|374|ارمنستان|Armenia
ge|995|گرجستان|Georgia
tm|993|ترکمنستان|Turkmenistan
uz|998|ازبکستان|Uzbekistan
tj|992|تاجیکستان|Tajikistan
pk|92|پاکستان|Pakistan
in|91|هند|India
cn|86|چین|China
jp|81|ژاپن|Japan
kr|82|کره جنوبی|South Korea
my|60|مالزی|Malaysia
th|66|تایلند|Thailand
id|62|اندونزی|Indonesia
us|1|ایالات متحده|United States
ca|1|کانادا|Canada
gb|44|بریتانیا|United Kingdom
de|49|آلمان|Germany
fr|33|فرانسه|France
it|39|ایتالیا|Italy
es|34|اسپانیا|Spain
nl|31|هلند|Netherlands
se|46|سوئد|Sweden
no|47|نروژ|Norway
ch|41|سوئیس|Switzerland
at|43|اتریش|Austria
be|32|بلژیک|Belgium
ru|7|روسیه|Russia
kz|7|قزاقستان|Kazakhstan
ua|380|اوکراین|Ukraine
eg|20|مصر|Egypt
lb|961|لبنان|Lebanon
sy|963|سوریه|Syria
jo|962|اردن|Jordan
au|61|استرالیا|Australia
br|55|برزیل|Brazil
`;

export const countries = RAW.trim().split('\n').map((l) => {
    const [iso, dial, fa, en] = l.split('|');
    return { iso, dial, fa, en };
});

export const DEFAULT_COUNTRY = 'ir';
export const byIso = (iso) => countries.find((c) => c.iso === iso);

/** طولانی‌ترین پیش‌شماره‌ای که با ابتدای رشتهٔ ارقام مطابقت دارد. */
export function matchDial(digits) {
    for (let len = 4; len >= 1; len--) {
        const c = countries.find((x) => x.dial === digits.slice(0, len));
        if (c) return c;
    }
    return null;
}