import type { FixedEvent } from '../types';

export const FIXED_EVENTS_Q1: Record<string, FixedEvent | FixedEvent[]> = {
	'01-01': {
		dateKey: '01-01',
		rank: 'solemnity',
		color: 'white',
		title_en: 'Mary, the Holy Mother of God',
		title_bn: 'ঈশ্বরজননী পবিত্রা মারিয়া',
		one_liner_en: 'Octave Day of Christmas honoring Mary as Theotokos (Mother of God).',
		one_liner_bn: 'বড়দিন অষ্টকের সমাপ্তি ও ঈশ্বরজননী রূপে মা মারিয়ার মহাপর্ব।',
		prayer_slug: 'hail-mary',
		lectionary_key: 'MARY_MOTHER_OF_GOD'
	},
	'01-02': {
		dateKey: '01-02',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saints Basil the Great and Gregory Nazianzen, Bishops and Doctors',
		title_bn: 'সাধু বাসিল ও সাধু গ্রেগরি নাজিয়ানজেন',
		one_liner_en: 'Fourth-century Cappadocian Fathers who defended Nicene orthodoxy.',
		one_liner_bn: 'চতুর্থ শতাব্দীর কাপাডোসীয় ধর্মপিতা ও মণ্ডলীর পণ্ডিতদ্বয়।',
		prayer_slug: 'glory-be'
	},
	'01-03': {
		dateKey: '01-03',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'The Most Holy Name of Jesus',
		title_bn: 'যিশুর পবিত্রতম নাম স্মরণ',
		one_liner_en: 'Honors the saving Name of Jesus, above every other name.',
		one_liner_bn: 'সর্বনাম-শ্রেষ্ঠ যিশুর পরিত্রাণকারী নামের বন্দনা।',
		prayer_slug: 'morning-offering'
	},
	'01-06': {
		dateKey: '01-06',
		rank: 'solemnity',
		color: 'white',
		title_en: 'The Epiphany of the Lord',
		title_bn: 'প্রভুর প্রকাশ পর্ব (এপিফানি)',
		one_liner_en: 'Manifestation of Christ the Savior to the Magi and all nations.',
		one_liner_bn: 'পণ্ডিতদের ও সকল জাতির নিকট মুক্তিদাতা খ্রিস্টের প্রকাশ।',
		prayer_slug: 'glory-be'
	},
	'01-07': {
		dateKey: '01-07',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Raymond of Penyafort, Priest',
		title_bn: 'সাধু রেমন্ড অফ পেনিয়াফোর্ট',
		one_liner_en: 'Dominican canonist and confessor who promoted pastoral mercy.',
		one_liner_bn: 'ডোমিনিকান ধর্মযাজক ও আইনশাস্ত্রবিদ।',
		prayer_slug: 'act-of-contrition'
	},
	'01-13': {
		dateKey: '01-13',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Hilary of Poitiers, Bishop and Doctor',
		title_bn: 'সাধু হিলারি, ধর্মাধ্যক্ষ ও পণ্ডিত',
		one_liner_en: 'Defender of Christ’s divinity against Arianism in the West.',
		one_liner_bn: 'খ্রিস্টের ঐশ্বরিক স্বভাবের অন্যতম প্রধান প্রবক্তা।',
		prayer_slug: 'glory-be'
	},
	'01-17': {
		dateKey: '01-17',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saint Anthony, Abbot',
		title_bn: 'সাধু অ্যান্টনি, মঠাধ্যক্ষ',
		one_liner_en: 'Father of Christian monasticism in the Egyptian desert.',
		one_liner_bn: 'মিশরীয় মরুভূমিতে খ্রিস্টীয় সন্ন্যাসব্রতের জনক।',
		prayer_slug: 'our-father'
	},
	'01-20': [
		{
			dateKey: '01-20',
			rank: 'optional_memorial',
			color: 'red',
			title_en: 'Saint Fabian, Pope and Martyr',
			title_bn: 'সাধু ফ্যাবিয়ান, পোপ ও শহীদ',
			one_liner_en: 'Third-century Pope martyred during the Decian persecution.',
			one_liner_bn: 'তৃতীয় শতাব্দীর পোপ ও খ্রিস্টের বিশ্বস্ত শহীদ।',
			prayer_slug: 'our-father'
		},
		{
			dateKey: '01-20',
			rank: 'optional_memorial',
			color: 'red',
			title_en: 'Saint Sebastian, Martyr',
			title_bn: 'সাধু সেবাস্টিয়ান, শহীদ',
			one_liner_en: 'Roman soldier and martyr who encouraged fellow Christians.',
			one_liner_bn: 'রোমান সৈনিক ও সাহসী খ্রিস্টীয় শহীদ।',
			prayer_slug: 'morning-offering'
		}
	],
	'01-21': {
		dateKey: '01-21',
		rank: 'obligatory_memorial',
		color: 'red',
		title_en: 'Saint Agnes, Virgin and Martyr',
		title_bn: 'সাধ্বী অ্যাগনেস, কুমারী ও শহীদ',
		one_liner_en: 'Young Roman virgin who gave her life for Christ at age twelve.',
		one_liner_bn: 'রোমের তরুণী কুমারী ও পবিত্র শহীদ।',
		prayer_slug: 'hail-mary'
	},
	'01-22': {
		dateKey: '01-22',
		rank: 'optional_memorial',
		color: 'red',
		title_en: 'Saint Vincent, Deacon and Martyr',
		title_bn: 'সাধু ভিনসেন্ট, সেবক ও শহীদ',
		one_liner_en: 'Spanish deacon of Saragossa who endured martyrdom under Diocletian.',
		one_liner_bn: 'স্পেনের সেবক ও অবিচল শহীদ।',
		prayer_slug: 'morning-offering'
	},
	'01-24': {
		dateKey: '01-24',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saint Francis de Sales, Bishop and Doctor',
		title_bn: 'সাধু ফ্রান্সিস দে সেলস',
		one_liner_en: 'Bishop of Geneva and gentle spiritual director of the laity.',
		one_liner_bn: 'জেনেভার ধর্মাধ্যক্ষ ও গৃহীদের আধ্যাত্মিক পথপ্রদর্শক।',
		prayer_slug: 'morning-offering'
	},
	'01-25': {
		dateKey: '01-25',
		rank: 'feast',
		color: 'white',
		title_en: 'The Conversion of Saint Paul the Apostle',
		title_bn: 'প্রেরিত সাধু পৌলের মনপরিবর্তন পর্ব',
		one_liner_en: 'Commemorates Saul’s encounter with the Risen Christ on the road to Damascus.',
		one_liner_bn: 'দামেস্কের পথে পুনরুত্থিত খ্রিস্টের সাথে সাধু পৌলের সাক্ষাৎ স্মরণ।',
		prayer_slug: 'glory-be',
		lectionary_key: 'CONVERSION_OF_PAUL'
	},
	'01-26': {
		dateKey: '01-26',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saints Timothy and Titus, Bishops',
		title_bn: 'সাধু তিমথি ও সাধু তীত, ধর্মাধ্যক্ষ',
		one_liner_en: 'Faithful companions and pastoral co-workers of Saint Paul.',
		one_liner_bn: 'সাধু পৌলের বিশ্বস্ত সহচর ও মণ্ডলীর পালকদ্বয়।',
		prayer_slug: 'our-father'
	},
	'01-27': {
		dateKey: '01-27',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Angela Merici, Virgin',
		title_bn: 'সাধ্বী অ্যাঞ্জেলা মেরিচি',
		one_liner_en: 'Foundress of the Ursulines dedicated to educating young women.',
		one_liner_bn: 'নারী শিক্ষার অগ্রদূত ও উরসুলাইন সংঘের প্রতিষ্ঠাতা।',
		prayer_slug: 'hail-mary'
	},
	'01-28': {
		dateKey: '01-28',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saint Thomas Aquinas, Priest and Doctor',
		title_bn: 'সাধু থমাস অ্যাকুইনাস, পণ্ডিত',
		one_liner_en: 'Angelic Doctor of the Church and author of the Summa Theologiae.',
		one_liner_bn: 'মণ্ডলীর প্রখ্যাত ধর্মতত্ত্ববিদ ও সুমা থিওলজিকার রচয়িতা।',
		prayer_slug: 'glory-be'
	},
	'01-31': {
		dateKey: '01-31',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saint John Bosco, Priest',
		title_bn: 'সাধু জন বস্কো, যাজক',
		one_liner_en: 'Founder of the Salesians and father and teacher of youth.',
		one_liner_bn: 'সেলিসিয়ান সংঘের প্রতিষ্ঠাতা ও যুবকদের পিতা ও শিক্ষক।',
		prayer_slug: 'morning-offering'
	},
	'02-02': {
		dateKey: '02-02',
		rank: 'feast',
		color: 'white',
		title_en: 'The Presentation of the Lord',
		title_bn: 'প্রভুর মন্দিরে উৎসর্গ পর্ব',
		one_liner_en: 'Forty days after Christmas, Jesus is presented in the Temple (Candlemas).',
		one_liner_bn: 'বড়দিনের চল্লিশ দিন পর যিশুকে মন্দিরে উৎসর্গ করার পর্ব।',
		prayer_slug: 'morning-offering',
		lectionary_key: 'PRESENTATION_OF_LORD'
	},
	'02-03': [
		{
			dateKey: '02-03',
			rank: 'optional_memorial',
			color: 'red',
			title_en: 'Saint Blaise, Bishop and Martyr',
			title_bn: 'সাধু ব্লেজ, ধর্মাধ্যক্ষ ও শহীদ',
			one_liner_en: 'Armenian bishop and physician invoked against ailments of the throat.',
			one_liner_bn: 'আর্মেনিয়ার ধর্মাধ্যক্ষ ও শহীদ।',
			prayer_slug: 'our-father'
		},
		{
			dateKey: '02-03',
			rank: 'optional_memorial',
			color: 'white',
			title_en: 'Saint Ansgar, Bishop',
			title_bn: 'সাধু আনসগার, ধর্মাধ্যক্ষ',
			one_liner_en: 'Apostle of the North who evangelized Denmark and Sweden.',
			one_liner_bn: 'স্ক্যান্ডিনেভিয়ার সুসমাচার প্রচারক।',
			prayer_slug: 'glory-be'
		}
	],
	'02-05': {
		dateKey: '02-05',
		rank: 'obligatory_memorial',
		color: 'red',
		title_en: 'Saint Agatha, Virgin and Martyr',
		title_bn: 'সাধ্বী আগাথা, কুমারী ও শহীদ',
		one_liner_en: 'Sicilian virgin martyr honored in the Roman Canon.',
		one_liner_bn: 'সিসিলির কুমারী ও খ্রিস্টের বিশ্বস্ত শহীদ।',
		prayer_slug: 'hail-mary'
	},
	'02-06': {
		dateKey: '02-06',
		rank: 'obligatory_memorial',
		color: 'red',
		title_en: 'Saint Paul Miki and Companions, Martyrs',
		title_bn: 'সাধু পল মিকি ও সঙ্গী শহীদগণ',
		one_liner_en: 'Twenty-six Japanese martyrs crucified in Nagasaki in 1597.',
		one_liner_bn: 'নাগাসাকিতে ক্রুশবিদ্ধ জাপানের ছাব্বিশ জন শহীদ।',
		prayer_slug: 'our-father'
	},
	'02-08': [
		{
			dateKey: '02-08',
			rank: 'optional_memorial',
			color: 'white',
			title_en: 'Saint Jerome Emiliani',
			title_bn: 'সাধু জেরোম এমিলিয়ানি',
			one_liner_en: 'Venetian founder of the Somascan Fathers, patron of orphans.',
			one_liner_bn: 'এতিম শিশুদের রক্ষাকর্তা ও সেবক।',
			prayer_slug: 'morning-offering'
		},
		{
			dateKey: '02-08',
			rank: 'optional_memorial',
			color: 'white',
			title_en: 'Saint Josephine Bakhita, Virgin',
			title_bn: 'সাধ্বী জোসেফিন বাখিতা',
			one_liner_en: 'Sudanese former slave who became a Canossian Sister in Italy.',
			one_liner_bn: 'সুদানের প্রাক্তন ক্রীতদাসী ও পরবর্তীতে খ্রিস্টীয় সন্ন্যাসিনী।',
			prayer_slug: 'salve-regina'
		}
	],
	'02-10': {
		dateKey: '02-10',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saint Scholastica, Virgin',
		title_bn: 'সাধ্বী স্কলাস্টিকা, কুমারী',
		one_liner_en: 'Twin sister of Saint Benedict and mother of Benedictine nuns.',
		one_liner_bn: 'সাধু বেনেডিক্টের যমজ ভগিনী ও সন্ন্যাসিনীদের জননী।',
		prayer_slug: 'glory-be'
	},
	'02-11': {
		dateKey: '02-11',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Our Lady of Lourdes',
		title_bn: 'লুর্দের মা মারিয়া',
		one_liner_en: 'Commemorates Mary’s apparitions to Saint Bernadette and World Day of the Sick.',
		one_liner_bn: 'লুর্দে সাধু বার্নাডেটের নিকট মা মারিয়ার দর্শন স্মরণ।',
		prayer_slug: 'hail-mary'
	},
	'02-14': {
		dateKey: '02-14',
		rank: 'obligatory_memorial',
		color: 'white',
		title_en: 'Saints Cyril, Monk, and Methodius, Bishop',
		title_bn: 'সাধু সিরিল ও সাধু মেথোডিয়াস',
		one_liner_en: 'Apostles to the Slavs and co-patrons of Europe.',
		one_liner_bn: 'স্লাভ জাতিসমূহের প্রেরিত ও ইউরোপের সহ-রক্ষক।',
		prayer_slug: 'glory-be'
	},
	'02-17': {
		dateKey: '02-17',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'The Seven Holy Founders of the Servite Order',
		title_bn: 'সার্ভাইট সংঘের সাত জন পবিত্র প্রতিষ্ঠাতা',
		one_liner_en: 'Florentine merchants who founded the Servants of Mary.',
		one_liner_bn: 'মা মারিয়ার সেবক সংঘের সাত জন প্রতিষ্ঠাতা।',
		prayer_slug: 'salve-regina'
	},
	'02-21': {
		dateKey: '02-21',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Peter Damian, Bishop and Doctor',
		title_bn: 'সাধু পিটার ড্যামিয়ান',
		one_liner_en: 'Benedictine reformer and Doctor of the Church.',
		one_liner_bn: 'মণ্ডলীর সংস্কারক ও পণ্ডিত।',
		prayer_slug: 'act-of-contrition'
	},
	'02-22': {
		dateKey: '02-22',
		rank: 'feast',
		color: 'white',
		title_en: 'The Chair of Saint Peter the Apostle',
		title_bn: 'প্রেরিত সাধু পিতরের আসন পর্ব',
		one_liner_en: 'Celebrates the unity of the Church founded upon Saint Peter.',
		one_liner_bn: 'সাধু পিতরের উপর প্রতিষ্ঠিত মণ্ডলীর ঐক্য উদযাপন।',
		prayer_slug: 'our-father',
		lectionary_key: 'CHAIR_OF_PETER'
	},
	'02-23': {
		dateKey: '02-23',
		rank: 'obligatory_memorial',
		color: 'red',
		title_en: 'Saint Polycarp, Bishop and Martyr',
		title_bn: 'সাধু পলিকার্প, ধর্মাধ্যক্ষ ও শহীদ',
		one_liner_en: 'Disciple of Saint John and Bishop of Smyrna martyred at age 86.',
		one_liner_bn: 'সাধু যোহনের শিষ্য ও স্মির্নার শহীদ ধর্মাধ্যক্ষ।',
		prayer_slug: 'glory-be'
	},
	'02-27': {
		dateKey: '02-27',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Gregory of Narek, Abbot and Doctor',
		title_bn: 'নারেকের সাধু গ্রেগরি, পণ্ডিত',
		one_liner_en: 'Armenian mystical poet and Doctor of the Church.',
		one_liner_bn: 'আর্মেনীয় মরমী কবি ও মণ্ডলীর পণ্ডিত।',
		prayer_slug: 'glory-be'
	},
	'03-04': {
		dateKey: '03-04',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Casimir',
		title_bn: 'সাধু ক্যাসিমির',
		one_liner_en: 'Polish prince known for charity, purity, and devotion to the Eucharist.',
		one_liner_bn: 'পোল্যান্ডের ধার্মিক রাজপুত্র ও খ্রিস্টভক্ত।',
		prayer_slug: 'morning-offering'
	},
	'03-07': {
		dateKey: '03-07',
		rank: 'obligatory_memorial',
		color: 'red',
		title_en: 'Saints Perpetua and Felicity, Martyrs',
		title_bn: 'সাধ্বী পার্পেটুয়া ও ফেলিসিটি, শহীদগণ',
		one_liner_en: 'Early Christian mothers martyred together in Carthage in 203.',
		one_liner_bn: 'কার্থেজের দুই খ্রিস্টীয় মাতা ও সাহসী শহীদ।',
		prayer_slug: 'our-father'
	},
	'03-08': {
		dateKey: '03-08',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint John of God, Religious',
		title_bn: 'ঈশ্বরের সাধু যোহন',
		one_liner_en: 'Founder of the Brothers Hospitallers, patron of hospitals and the sick.',
		one_liner_bn: 'অসুস্থদের সেবায় নিবেদিত ব্রাদার্স হসপিটালার্সের প্রতিষ্ঠাতা।',
		prayer_slug: 'morning-offering'
	},
	'03-09': {
		dateKey: '03-09',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Frances of Rome, Religious',
		title_bn: 'রোমের সাধ্বী ফ্রান্সেস',
		one_liner_en: 'Wife, mother, and foundress who served the poor of Rome.',
		one_liner_bn: 'রোমের দরিদ্রদের সেবিকা ও মাতা।',
		prayer_slug: 'hail-mary'
	},
	'03-17': {
		dateKey: '03-17',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Patrick, Bishop',
		title_bn: 'সাধু প্যাট্রিক, ধর্মাধ্যক্ষ',
		one_liner_en: 'Missionary bishop and Apostle of Ireland.',
		one_liner_bn: 'আয়ারল্যান্ডের প্রেরিত ও ধর্মাধ্যক্ষ।',
		prayer_slug: 'glory-be'
	},
	'03-18': {
		dateKey: '03-18',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Cyril of Jerusalem, Bishop and Doctor',
		title_bn: 'জেরুজালেমের সাধু সিরিল',
		one_liner_en: 'Renowned for his Catechetical Lectures to newly baptized Christians.',
		one_liner_bn: 'নব-দীক্ষিতদের শিক্ষাদানের জন্য প্রখ্যাত ধর্মাধ্যক্ষ ও পণ্ডিত।',
		prayer_slug: 'glory-be'
	},
	'03-19': {
		dateKey: '03-19',
		rank: 'solemnity',
		color: 'white',
		title_en: 'Saint Joseph, Spouse of the Blessed Virgin Mary',
		title_bn: 'ধন্যা কুমারী মারিয়ার স্বামী সাধু যোসেফ',
		one_liner_en: 'Patron of the Universal Church, foster-father of Jesus.',
		one_liner_bn: 'সর্বজনীন মণ্ডলীর রক্ষক ও যিশুর পালকপিতা।',
		prayer_slug: 'morning-offering',
		lectionary_key: 'ST_JOSEPH'
	},
	'03-23': {
		dateKey: '03-23',
		rank: 'optional_memorial',
		color: 'white',
		title_en: 'Saint Turibius of Mogrovejo, Bishop',
		title_bn: 'সাধু তুরিবিয়াস, ধর্মাধ্যক্ষ',
		one_liner_en: 'Archbishop of Lima who defended indigenous peoples in Peru.',
		one_liner_bn: 'পেরুর আদিবাসীদের রক্ষাকারী মহাধর্মাধ্যক্ষ।',
		prayer_slug: 'our-father'
	},
	'03-25': {
		dateKey: '03-25',
		rank: 'solemnity',
		color: 'white',
		title_en: 'The Annunciation of the Lord',
		title_bn: 'প্রভুর মঙ্গলবাণী পর্ব',
		one_liner_en: 'The Angel Gabriel announces to Mary that she will conceive the Son of God.',
		one_liner_bn: 'দূত গাব্রিয়েল মারিয়াকে ঈশ্বরপুত্রের জন্মের মঙ্গলবাণী শোনান।',
		prayer_slug: 'angelus',
		lectionary_key: 'ANNUNCIATION'
	}
};
