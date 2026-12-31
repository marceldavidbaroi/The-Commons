import type { FixedEvent } from '../types';

export const FIXED_EVENTS_Q2: Record<string, FixedEvent | FixedEvent[]> = {
	'04-02': {
		dateKey: '04-02',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Francis of Paola, Hermit',
		title_bn: 'সাধু ফ্রান্সিস অফ পাওলা',
		one_liner_en: 'Italian hermit and founder of the Order of Minims.',
		one_liner_bn: 'ইতালীয় তপস্বী ও মিনিম সংঘের প্রতিষ্ঠাতা।',
		prayer_slug: 'act-of-contrition'
	},
	'04-04': {
		dateKey: '04-04',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Isidore, Bishop and Doctor',
		title_bn: 'সাধু ইসিডোর, ধর্মাধ্যক্ষ ও পণ্ডিত',
		one_liner_en: 'Archbishop of Seville and encyclopedist of Christian learning.',
		one_liner_bn: 'সেভিলের মহাধর্মাধ্যক্ষ ও মণ্ডলীর পণ্ডিত।',
		prayer_slug: 'glory-be'
	},
	'04-05': {
		dateKey: '04-05',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Vincent Ferrer, Priest',
		title_bn: 'সাধু ভিনসেন্ট ফেরার, যাজক',
		one_liner_en: 'Dominican missionary preacher across Western Europe.',
		one_liner_bn: 'ডোমিনিকান ধর্মপ্রচারক ও শান্তিদূত।',
		prayer_slug: 'our-father'
	},
	'04-07': {
		dateKey: '04-07',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saint John Baptist de la Salle, Priest',
		title_bn: 'সাধু জন ব্যাপটিস্ট দে লা সাল',
		one_liner_en: 'Founder of the Brothers of the Christian Schools and patron of teachers.',
		one_liner_bn: 'খ্রিস্টীয় বিদ্যালয়ের ব্রাদারদের প্রতিষ্ঠাতা ও শিক্ষকদের রক্ষক।',
		prayer_slug: 'morning-offering'
	},
	'04-11': {
		dateKey: '04-11',
		rank: 'obligatory_memorial',
		color: 'red',
		title_en: 'Saint Stanislaus, Bishop and Martyr',
		title_bn: 'সাধু স্তানিস্লাউস, ধর্মাধ্যক্ষ ও শহীদ',
		one_liner_en: 'Bishop of Krakow martyred for defending moral justice.',
		one_liner_bn: 'ন্যায়বিচার রক্ষায় শহীদ ক্রাকাউয়ের ধর্মাধ্যক্ষ।',
		prayer_slug: 'our-father'
	},
	'04-13': {
		dateKey: '04-13',
		rank: 'optional_memorial',
		color: 'red',
		title_en: 'Saint Martin I, Pope and Martyr',
		title_bn: 'সাধু মার্টিন প্রথম, পোপ ও শহীদ',
		one_liner_en: 'Seventh-century Pope who suffered exile for defending orthodox faith.',
		one_liner_bn: 'সপ্তম শতাব্দীর পোপ ও সত্য ধর্মের জন্য শহীদ।',
		prayer_slug: 'regina-caeli'
	},
	'04-21': {
		dateKey: '04-21',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Anselm, Bishop and Doctor',
		title_bn: 'সাধু আনসেল্ম, ধর্মাধ্যক্ষ ও পণ্ডিত',
		one_liner_en: 'Archbishop of Canterbury known for “faith seeking understanding.”',
		one_liner_bn: 'ক্যান্টারবারির মহাধর্মাধ্যক্ষ ও খ্যাতনামা ধর্মতত্ত্ববিদ।',
		prayer_slug: 'glory-be'
	},
	'04-23': [
		{
			dateKey: '04-23',
			rank: 'optional_memorial',
			color: 'red',
			title_en: 'Saint George, Martyr',
			title_bn: 'সাধু জর্জ, শহীদ',
			one_liner_en: 'Soldier martyr venerated throughout East and West for courage.',
			one_liner_bn: 'সাহসিকতার জন্য পূর্ব ও পশ্চিমে সমাদৃত খ্রিস্টীয় শহীদ।',
			prayer_slug: 'regina-caeli'
		},
		{
			dateKey: '04-23',
			rank: 'optional_memorial',
			color: 'red',
			title_en: 'Saint Adalbert, Bishop and Martyr',
			title_bn: 'সাধু অ্যাডালবার্ট, ধর্মাধ্যক্ষ ও শহীদ',
			one_liner_en: 'Bishop of Prague and missionary martyr to Prussia.',
			one_liner_bn: 'প্রাগের ধর্মাধ্যক্ষ ও প্রুশিয়ায় শহীদ।',
			prayer_slug: 'regina-caeli'
		}
	],
	'04-24': {
		dateKey: '04-24',
		rank: 'optional_memorial',
		color: 'red',
		title_en: 'Saint Fidelis of Sigmaringen, Priest and Martyr',
		title_bn: 'সাধু ফিডেলিস, যাজক ও শহীদ',
		one_liner_en: 'Capuchin friar martyred while preaching the Catholic faith.',
		one_liner_bn: 'কাপুচিন ধর্মযাজক ও শহীদ।',
		prayer_slug: 'regina-caeli'
	},
	'04-25': {
		dateKey: '04-25',
		rank: 'feast',
		color: 'red',
		title_en: 'Saint Mark, Evangelist',
		title_bn: 'সুসমাচার লেখক সাধু মার্ক',
		one_liner_en: 'Author of the second Gospel and companion of Saints Peter and Paul.',
		one_liner_bn: 'দ্বিতীয় সুসমাচারের রচয়িতা ও সাধু পিতরের সহচর।',
		prayer_slug: 'regina-caeli',
		lectionary_key: 'ST_MARK'
	},
	'04-28': [
		{
			dateKey: '04-28',
			rank: 'optional_memorial',
			color: 'red',
			title_en: 'Saint Peter Chanel, Priest and Martyr',
			title_bn: 'সাধু পিটার চ্যানেল, যাজক ও শহীদ',
			one_liner_en: 'Marist missionary and first martyr of Oceania.',
			one_liner_bn: 'ওশেনিয়ার প্রথম খ্রিস্টীয় শহীদ।',
			prayer_slug: 'regina-caeli'
		},
		{
			dateKey: '04-28',
			rank: 'optional_memorial',
			color: 'white',
			title_en: 'Saint Louis Grignion de Montfort, Priest',
			title_bn: 'সাধু লুই দে মন্টফোর্ট',
			one_liner_en: 'French missionary renowned for devotion to Jesus through Mary.',
			one_liner_bn: 'মা মারিয়ার প্রতি গভীর ভক্তির প্রবক্তা।',
			prayer_slug: 'hail-mary'
		}
	],
	'04-29': {
		dateKey: '04-29',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saint Catherine of Siena, Virgin and Doctor',
		title_bn: 'সিয়েনার সাধ্বী ক্যাথরিন, পণ্ডিত',
		one_liner_en: 'Dominican mystic and Doctor of the Church who worked for papal unity.',
		one_liner_bn: 'মণ্ডলীর ঐক্যের জন্য কর্মরত ডোমিনিকান সাধ্বী ও পণ্ডিত।',
		prayer_slug: 'regina-caeli'
	},
	'04-30': {
		dateKey: '04-30',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Pius V, Pope',
		title_bn: 'সাধু পিয়াস পঞ্চম, পোপ',
		one_liner_en: 'Pope who implemented the reforms of the Council of Trent.',
		one_liner_bn: 'ট্রেন্ট মহাসভার সংস্কার বাস্তবায়নকারী পোপ।',
		prayer_slug: 'salve-regina'
	},
	'05-01': {
		dateKey: '05-01',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Joseph the Worker',
		title_bn: 'কর্মজীবী সাধু যোসেফ',
		one_liner_en: 'Honors Saint Joseph as the model of humble, sanctified human labor.',
		one_liner_bn: 'শ্রমজীবী মানুষের আদর্শ সাধু যোসেফের স্মরণ।',
		prayer_slug: 'morning-offering'
	},
	'05-02': {
		dateKey: '05-02',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saint Athanasius, Bishop and Doctor',
		title_bn: 'সাধু অ্যাথানাসিয়াস, ধর্মাধ্যক্ষ ও পণ্ডিত',
		one_liner_en: 'Bishop of Alexandria and champion of the Nicene Creed.',
		one_liner_bn: 'আলেকজান্দ্রিয়ার ধর্মাধ্যক্ষ ও নিসীয় ধর্মমতের রক্ষক।',
		prayer_slug: 'glory-be'
	},
	'05-03': {
		dateKey: '05-03',
		rank: 'feast',
		color: 'red',
		title_en: 'Saints Philip and James, Apostles',
		title_bn: 'প্রেরিত সাধু ফিলিপ ও যাকোব',
		one_liner_en: 'Two Apostles who proclaimed the Gospel and sealed their faith in martyrdom.',
		one_liner_bn: 'দুই প্রেরিত যাঁরা সুসমাচার প্রচার ও শহীদত্ব বরণ করেছিলেন।',
		prayer_slug: 'regina-caeli',
		lectionary_key: 'PHILIP_AND_JAMES'
	},
	'05-10': {
		dateKey: '05-10',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint John of Avila, Priest and Doctor',
		title_bn: 'আভিলার সাধু যোহন, পণ্ডিত',
		one_liner_en: 'Spanish preacher and spiritual advisor to saints of the Golden Age.',
		one_liner_bn: 'স্পেনের প্রখ্যাত ধর্মপ্রচারক ও মণ্ডলীর পণ্ডিত।',
		prayer_slug: 'morning-offering'
	},
	'05-12': [
		{
			dateKey: '05-12',
			rank: 'optional_memorial',
			color: 'red',
			title_en: 'Saints Nereus and Achilleus, Martyrs',
			title_bn: 'সাধু নেরিয়াস ও অ্যাকিলিয়াস, শহীদগণ',
			one_liner_en: 'Roman soldiers who laid down their arms for Christ.',
			one_liner_bn: 'রোমান সৈনিক যাঁরা খ্রিস্টের জন্য শহীদ হয়েছিলেন।',
			prayer_slug: 'regina-caeli'
		},
		{
			dateKey: '05-12',
			rank: 'optional_memorial',
			color: 'red',
			title_en: 'Saint Pancras, Martyr',
			title_bn: 'সাধু প্যানক্রাস, শহীদ',
			one_liner_en: 'Fourteen-year-old Roman martyr under Diocletian.',
			one_liner_bn: 'রোমের কিশোর খ্রিস্টীয় শহীদ।',
			prayer_slug: 'regina-caeli'
		}
	],
	'05-13': {
		dateKey: '05-13',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Our Lady of Fatima',
		title_bn: 'ফাতিমার মা মারিয়া',
		one_liner_en: 'Commemorates Mary’s 1917 apparitions calling the world to prayer and penance.',
		one_liner_bn: '১৯১৭ সালে ফাতিমায় মা মারিয়ার প্রার্থনা ও প্রায়শ্চিত্তের আহ্বান স্মরণ।',
		prayer_slug: 'hail-mary'
	},
	'05-14': {
		dateKey: '05-14',
		rank: 'feast',
		color: 'red',
		title_en: 'Saint Matthias, Apostle',
		title_bn: 'প্রেরিত সাধু মথিয়',
		one_liner_en: 'Chosen to take the place of Judas among the Twelve Apostles.',
		one_liner_bn: 'দ্বাদশ প্রেরিতদের মধ্যে যিহূদার স্থানে মনোনীত প্রেরিত।',
		prayer_slug: 'regina-caeli',
		lectionary_key: 'ST_MATTHIAS'
	},
	'05-18': {
		dateKey: '05-18',
		rank: 'optional_memorial',
		color: 'red',
		title_en: 'Saint John I, Pope and Martyr',
		title_bn: 'সাধু যোহন প্রথম, পোপ ও শহীদ',
		one_liner_en: 'Sixth-century Pope who died in prison at Ravenna.',
		one_liner_bn: 'ষষ্ঠ শতাব্দীর পোপ ও শহীদ।',
		prayer_slug: 'our-father'
	},
	'05-20': {
		dateKey: '05-20',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Bernardine of Siena, Priest',
		title_bn: 'সিয়েনার সাধু বার্নার্ডিন',
		one_liner_en: 'Franciscan preacher who promoted devotion to the Holy Name of Jesus.',
		one_liner_bn: 'যিশুর পবিত্র নামের ভক্তি প্রচারক ফ্রান্সিসকান যাজক।',
		prayer_slug: 'morning-offering'
	},
	'05-21': {
		dateKey: '05-21',
		rank: 'optional_memorial',
		color: 'red',
		title_en: 'Saint Christopher Magallanes, Priest, and Companions, Martyrs',
		title_bn: 'সাধু ক্রিস্টোফার মাগালানেস ও সঙ্গী শহীদগণ',
		one_liner_en: 'Twenty-five Mexican martyrs of the Cristero persecution.',
		one_liner_bn: 'মেক্সিকোর পঁচিশ জন খ্রিস্টীয় শহীদ।',
		prayer_slug: 'our-father'
	},
	'05-22': {
		dateKey: '05-22',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Rita of Cascia, Religious',
		title_bn: 'ক্যাসিয়ার সাধ্বী রিতা',
		one_liner_en: 'Wife, mother, and Augustinian nun, patroness of impossible causes.',
		one_liner_bn: 'ধৈর্য ও ক্ষমার প্রতীক এবং অসাধ্য বিষয়ের মধ্যস্থতাকারিণী।',
		prayer_slug: 'salve-regina'
	},
	'05-25': [
		{
			dateKey: '05-25',
			rank: 'optional_memorial',
			color: 'white',
			title_en: 'Saint Bede the Venerable, Priest and Doctor',
			title_bn: 'সাধু বিড, যাজক ও পণ্ডিত',
			one_liner_en: 'English Benedictine monk and historian of the early English Church.',
			one_liner_bn: 'ইংল্যান্ডের বেনেডিক্টাইন সন্ন্যাসী ও ইতিহাসবিদ।',
			prayer_slug: 'glory-be'
		},
		{
			dateKey: '05-25',
			rank: 'optional_memorial',
			color: 'white',
			title_en: 'Saint Gregory VII, Pope',
			title_bn: 'সাধু গ্রেগরি সপ্তম, পোপ',
			one_liner_en: 'Great reforming Pope of the eleventh century.',
			one_liner_bn: 'একাদশ শতাব্দীর সংস্কারক পোপ।',
			prayer_slug: 'our-father'
		},
		{
			dateKey: '05-25',
			rank: 'optional_memorial',
			color: 'white',
			title_en: 'Saint Mary Magdalene de’ Pazzi, Virgin',
			title_bn: 'সাধ্বী মারিয়া মাগ্দালেনা দে পাজ্জি',
			one_liner_en: 'Carmelite mystic of Florence devoted to the Passion.',
			one_liner_bn: 'ফ্লোরেন্সের কার্মেলাইট মরমী সাধ্বী।',
			prayer_slug: 'morning-offering'
		}
	],
	'05-26': {
		dateKey: '05-26',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saint Philip Neri, Priest',
		title_bn: 'সাধু ফিলিপ নেরি, যাজক',
		one_liner_en: 'Founder of the Oratory and joyful “Apostle of Rome.”',
		one_liner_bn: 'রোমের আনন্দময় প্রেরিত ও অরাটরি সংঘের প্রতিষ্ঠাতা।',
		prayer_slug: 'glory-be'
	},
	'05-27': {
		dateKey: '05-27',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Augustine of Canterbury, Bishop',
		title_bn: 'ক্যান্টারবারির সাধু অগাস্টিন',
		one_liner_en: 'Benedictine missionary sent by Pope Gregory the Great to England.',
		one_liner_bn: 'ইংল্যান্ডে সুসমাচার প্রচারক ও ক্যান্টারবারির প্রথম মহাধর্মাধ্যক্ষ।',
		prayer_slug: 'our-father'
	},
	'05-29': {
		dateKey: '05-29',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Paul VI, Pope',
		title_bn: 'সাধু পল ষষ্ঠ, পোপ',
		one_liner_en: 'Pope who guided the Second Vatican Council to completion.',
		one_liner_bn: 'দ্বিতীয় ভ্যাটিকান মহাসভা পরিচালনাকারী পোপ।',
		prayer_slug: 'glory-be'
	},
	'05-31': {
		dateKey: '05-31',
		rank: 'feast',
		color: 'white',
		title_en: 'The Visitation of the Blessed Virgin Mary',
		title_bn: 'ধন্যা কুমারী মারিয়ার এলিজাবেথ দর্শন',
		one_liner_en: 'Mary visits Elizabeth and proclaims the Magnificat.',
		one_liner_bn: 'মা মারিয়ার এলিজাবেথের গৃহে গমন ও মাগনিফিকাত স্তুতিগীত।',
		prayer_slug: 'hail-mary',
		lectionary_key: 'VISITATION'
	},
	'06-01': {
		dateKey: '06-01',
		rank: 'obligatory_memorial',
		color: 'red',
		title_en: 'Saint Justin, Martyr',
		title_bn: 'সাধু জাস্টিন, শহীদ',
		one_liner_en: 'Second-century Christian philosopher and apologist martyred in Rome.',
		one_liner_bn: 'দ্বিতীয় শতাব্দীর খ্রিস্টীয় দার্শনিক ও রোমে শহীদ।',
		prayer_slug: 'glory-be'
	},
	'06-02': {
		dateKey: '06-02',
		rank: 'optional_memorial',
		color: 'red',
		title_en: 'Saints Marcellinus and Peter, Martyrs',
		title_bn: 'সাধু মার্সেলিনাস ও পিটার, শহীদগণ',
		one_liner_en: 'Roman priest and exorcist martyred under Diocletian.',
		one_liner_bn: 'রোমের যাজক ও খ্রিস্টের বিশ্বস্ত শহীদদ্বয়।',
		prayer_slug: 'our-father'
	},
	'06-03': {
		dateKey: '06-03',
		rank: 'obligatory_memorial',
		color: 'red',
		title_en: 'Saint Charles Lwanga and Companions, Martyrs',
		title_bn: 'সাধু চার্লস লুওয়াঙ্গা ও সঙ্গী শহীদগণ',
		one_liner_en: 'Young Ugandan martyrs who died for faith and chastity in 1886.',
		one_liner_bn: 'উগান্ডার সাহসী তরুণ খ্রিস্টীয় শহীদগণ।',
		prayer_slug: 'our-father'
	},
	'06-05': {
		dateKey: '06-05',
		rank: 'obligatory_memorial',
		color: 'red',
		title_en: 'Saint Boniface, Bishop and Martyr',
		title_bn: 'সাধু বনিফেস, ধর্মাধ্যক্ষ ও শহীদ',
		one_liner_en: 'Apostle of Germany martyred in Frisia in 754.',
		one_liner_bn: 'জার্মানির প্রেরিত ও শহীদ ধর্মাধ্যক্ষ।',
		prayer_slug: 'morning-offering'
	},
	'06-06': {
		dateKey: '06-06',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Norbert, Bishop',
		title_bn: 'সাধু নরবার্ট, ধর্মাধ্যক্ষ',
		one_liner_en: 'Founder of the Premonstratensian Canons and Archbishop of Magdeburg.',
		one_liner_bn: 'নরবার্টাইন সংঘের প্রতিষ্ঠাতা ও ধর্মাধ্যক্ষ।',
		prayer_slug: 'glory-be'
	},
	'06-09': {
		dateKey: '06-09',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Ephrem, Deacon and Doctor',
		title_bn: 'সাধু এফ্রেম, সেবক ও পণ্ডিত',
		one_liner_en: 'Syriac poet-theologian known as the “Harp of the Holy Spirit.”',
		one_liner_bn: 'সিরীয় কবি-ধর্মতত্ত্ববিদ ও মণ্ডলীর পণ্ডিত।',
		prayer_slug: 'glory-be'
	},
	'06-11': {
		dateKey: '06-11',
		rank: 'obligatory_memorial',
		color: 'red',
		title_en: 'Saint Barnabas, Apostle',
		title_bn: 'প্রেরিত সাধু বার্নাবাস',
		one_liner_en: '“Son of Encouragement” and missionary companion of Saint Paul.',
		one_liner_bn: 'সাধু পৌলের সহকর্মী ও উৎসাহদাতা প্রেরিত।',
		prayer_slug: 'our-father'
	},
	'06-13': {
		dateKey: '06-13',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saint Anthony of Padua, Priest and Doctor',
		title_bn: 'পাদুয়ার সাধু অ্যান্টনি',
		one_liner_en: 'Franciscan preacher, wonder-worker, and Evangelical Doctor.',
		one_liner_bn: 'ফ্রান্সিসকান প্রচারক ও মণ্ডলীর পণ্ডিত।',
		prayer_slug: 'morning-offering'
	},
	'06-19': {
		dateKey: '06-19',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Romuald, Abbot',
		title_bn: 'সাধু রোমুয়াল্ড, মঠাধ্যক্ষ',
		one_liner_en: 'Founder of the Camaldolese Benedictine monks.',
		one_liner_bn: 'কামালদোলিজ সন্ন্যাসী সংঘের প্রতিষ্ঠাতা।',
		prayer_slug: 'our-father'
	},
	'06-21': {
		dateKey: '06-21',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saint Aloysius Gonzaga, Religious',
		title_bn: 'সাধু আলয়সিয়াস গঞ্জাগা',
		one_liner_en: 'Jesuit scholastic who died caring for plague victims in Rome.',
		one_liner_bn: 'প্লেগ আক্রান্তদের সেবায় জীবন উৎসর্গকারী জেসুইট সাধু।',
		prayer_slug: 'morning-offering'
	},
	'06-22': [
		{
			dateKey: '06-22',
			rank: 'optional_memorial',
			color: 'white',
			title_en: 'Saint Paulinus of Nola, Bishop',
			title_bn: 'নোলার সাধু পাউলিনাস',
			one_liner_en: 'Roman senator who gave his wealth to the poor and served as bishop.',
			one_liner_bn: 'দরিদ্রদের মাঝে সম্পদ দানকারী রোমান ধর্মাধ্যক্ষ।',
			prayer_slug: 'our-father'
		},
		{
			dateKey: '06-22',
			rank: 'optional_memorial',
			color: 'red',
			title_en: 'Saints John Fisher, Bishop, and Thomas More, Martyrs',
			title_bn: 'সাধু জন ফিশার ও সাধু থমাস মোর, শহীদগণ',
			one_liner_en: 'English martyrs who chose fidelity to conscience and the Church over royal favor.',
			one_liner_bn: 'বিবেকের স্বাধীনতা ও মণ্ডলীর বিশ্বস্ততার জন্য ইংল্যান্ডে শহীদ।',
			prayer_slug: 'act-of-contrition'
		}
	],
	'06-24': {
		dateKey: '06-24',
		rank: 'solemnity',
		color: 'white',
		title_en: 'The Nativity of Saint John the Baptist',
		title_bn: 'সাধু যোহন দীক্ষাদাতার জন্মোৎসব',
		one_liner_en: 'Celebrates the birth of the Precursor who prepared the way for Christ.',
		one_liner_bn: 'খ্রিস্টের পথ প্রস্তুতকারী অগ্রদূত যোহনের জন্মের মহাপর্ব।',
		prayer_slug: 'glory-be',
		lectionary_key: 'NATIVITY_JOHN_BAPTIST'
	},
	'06-27': {
		dateKey: '06-27',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Cyril of Alexandria, Bishop and Doctor',
		title_bn: 'আলেকজান্দ্রিয়ার সাধু সিরিল',
		one_liner_en: 'Defender of Mary’s title as Mother of God (Theotokos) at Ephesus.',
		one_liner_bn: 'ইফেসাস মহাসভায় ঈশ্বরজননী তত্ত্বের রক্ষক ধর্মাধ্যক্ষ।',
		prayer_slug: 'hail-mary'
	},
	'06-28': {
		dateKey: '06-28',
		rank: 'obligatory_memorial',
		color: 'red',
		title_en: 'Saint Irenaeus, Bishop and Martyr',
		title_bn: 'সাধু ইরেনিয়াস, ধর্মাধ্যক্ষ ও শহীদ',
		one_liner_en: 'Bishop of Lyons, Doctor of Unity, and early witness to apostolic tradition.',
		one_liner_bn: 'লিওঁর ধর্মাধ্যক্ষ ও প্রেরিতিক ঐতিহ্যের সাক্ষী।',
		prayer_slug: 'glory-be'
	},
	'06-29': {
		dateKey: '06-29',
		rank: 'solemnity',
		color: 'red',
		title_en: 'Saints Peter and Paul, Apostles',
		title_bn: 'প্রেরিত সাধু পিতর ও পৌল',
		one_liner_en: 'Twin pillars of the Church in Rome, martyred under Nero.',
		one_liner_bn: 'রোম মণ্ডলীর দুই স্তম্ভ ও খ্রিস্টের বিশ্বস্ত শহীদ।',
		prayer_slug: 'our-father',
		lectionary_key: 'PETER_AND_PAUL'
	},
	'06-30': {
		dateKey: '06-30',
		rank: 'optional_memorial',
		color: 'red',
		title_en: 'The First Martyrs of the Holy Roman Church',
		title_bn: 'পবিত্র রোম মণ্ডলীর প্রথম শহীদগণ',
		one_liner_en: 'Unnamed Christians martyred in Rome under Emperor Nero in AD 64.',
		one_liner_bn: 'সম্রাট নিরোর সময়ে রোমে নিহত প্রথম খ্রিস্টীয় শহীদগণ।',
		prayer_slug: 'our-father'
	}
};
