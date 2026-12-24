// კონფიდენციალურობის პოლიტიკის ტექსტი სამ ენაზე. გვერდებს აწყობს tools/pages.js.
// თუ აპი ახალ სერვისს დაუკავშირდება ან ახალ მონაცემს შეინახავს — აქაც უნდა აისახოს და UPDATED შეიცვალოს.
const EMAIL = 'info@5amindi.ge';
const mail = `<a href="mailto:${EMAIL}">${EMAIL}</a>`;
const a = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const L = {
  om: a('https://open-meteo.com/en/terms', 'Open-Meteo'),
  met: a('https://www.met.no/en/About-us/privacy', 'MET Norway (yr.no)'),
  bdc: a('https://www.bigdatacloud.com/privacy-and-cookie-policy', 'BigDataCloud'),
  gh: a('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', 'GitHub Pages'),
  cf: a('https://www.cloudflare.com/privacypolicy/', 'Cloudflare')
};

module.exports = {
  ka: {
    title: 'კონფიდენციალურობის პოლიტიკა | ხუთი ამინდი',
    desc: 'რა მონაცემებს იყენებს 5amindi.ge, სად ინახება და ვის ეგზავნება. ანგარიში, რეკლამა და cookie არ გვაქვს.',
    link: 'კონფიდენციალურობა', back: '← აპში დაბრუნება', h: 'კონფიდენციალურობის პოლიტიკა', updated: 'ბოლო განახლება: 24 დეკემბერი, 2026',
    short: ['ანგარიში და რეგისტრაცია არ სჭირდება.', 'რეკლამა არ არის და cookie-ებს არ ვიყენებთ.', 'მონაცემებს არ ვყიდით.', 'შენი ქალაქები და პარამეტრები მხოლოდ შენს მოწყობილობაზე ინახება.'],
    shortH: 'მოკლედ',
    s: [
      ['ვინ ვართ', [`„ხუთი ამინდი“ (5amindi.ge) ამინდის უფასო ვებ აპია. კონფიდენციალურობის საკითხებზე მოგვწერე: ${mail}.`]],
      ['მდებარეობა', ['აპი მდებარეობას მხოლოდ მაშინ იყენებს, როცა 📍 ღილაკს დააჭერ და ბრაუზერში ნებართვას მისცემ. კოორდინატს ~100 მეტრამდე ვამრგვალებთ და მხოლოდ ამინდისა და ადგილის სახელის მისაღებად ვიყენებთ. ფონურად მდებარეობას არ ვადევნებთ თვალს.', 'ამის ნაცვლად შეგიძლია ქალაქი სახელით მოძებნო. ნებართვას ნებისმიერ დროს გააუქმებ ბრაუზერის პარამეტრებიდან.']],
      ['რა ინახება შენს მოწყობილობაზე', ['ბრაუზერის მეხსიერებაში ინახება: არჩეული ადგილი, ფავორიტები, პარამეტრები (ენა, ერთეულები, თემა), ბოლო პროგნოზები ოფლაინ სანახავად, yr.no-ს სიზუსტის ჩანაწერები და უკვე ნაჩვენები შეტყობინებების სია.', 'ამ ჩანაწერებს ჩვენ ვერ ვხედავთ. მათ წასაშლელად ბრაუზერის პარამეტრებში გაასუფთავე 5amindi.ge-ს მონაცემები.']],
      ['ვის ეგზავნება მონაცემი', ['პროგნოზის მისაღებად შენი ბრაუზერი პირდაპირ უკავშირდება ქვემოთ ჩამოთვლილ სერვისებს. როგორც ნებისმიერი საიტის გახსნისას, ისინი შენს IP მისამართს ხედავენ და უსაფრთხოებისთვის შეიძლება დროებით შეინახონ (Open-Meteo და MET Norway — 90 დღემდე).', [
        `${L.om} — ადგილის კოორდინატი და საძიებო სიტყვა: პროგნოზი, ჰაერის ხარისხი, ისტორია, ქალაქის ძებნა.`,
        `${L.met} — ადგილის კოორდინატი: პროგნოზი.`,
        `${L.bdc} — კოორდინატი, მხოლოდ 📍 ღილაკის გამოყენებისას: ადგილის სახელი.`,
        `${L.gh} — საიტის ჰოსტინგი.`,
        `${L.cf} — ვიზიტების სტატისტიკა და ${EMAIL}-ის ფოსტის გადამისამართება.`]]],
      ['სტატისტიკა', ['Cloudflare Web Analytics-ით ვხედავთ ჯამურ მონაცემებს: რამდენი ვიზიტია, რომელი გვერდი გაიხსნა, ქვეყანა, ბრაუზერი, მოწყობილობის ტიპი, საიდან მოვიდა ვიზიტორი და რა სისწრაფით ჩაიტვირთა გვერდი. ის cookie-ებს არ იყენებს და ჩვენ კონკრეტულ ადამიანს ვერ ვცნობთ.']],
      ['შეტყობინებები', ['წვიმისა და საშიში ამინდის შეტყობინება მხოლოდ შენი თანხმობით ირთვება. არჩეული ადგილი მოწყობილობაზე რჩება, და ბრაუზერი დროდადრო თვითონ ამოწმებს პროგნოზს Open-Meteo-ში. გამორთვა შეგიძლია აპის პარამეტრებიდან (⚙).']],
      ['გაზიარება და ელფოსტა', ['გასაზიარებელი სურათი შენს მოწყობილობაზე იქმნება და ჩვენთან არ იგზავნება.', 'თუ მოგვწერ, შენს მისამართსა და წერილს მხოლოდ პასუხისთვის გამოვიყენებთ. მოთხოვნით წავშლით.']],
      ['შენი უფლებები', [`შეგიძლია გვკითხო, რა ვიცით შენზე, და მოითხოვო გასწორება ან წაშლა: ${mail}. რადგან ანგარიშები არ გვაქვს, ჩვეულებრივ მხოლოდ შენი ელფოსტის მიმოწერა გვექნება.`, `თუ თვლი, რომ შენი უფლებები დაირღვა, შეგიძლია მიმართო ${a('https://pdps.ge', 'პერსონალურ მონაცემთა დაცვის სამსახურს')}.`]],
      ['ბავშვები', ['აპი ყველა ასაკისთვისაა და ბავშვებისგან პირად ინფორმაციას შეგნებულად არ ვაგროვებთ.']],
      ['ცვლილებები', ['თუ აპში რამე შეიცვლება, მაგალითად რეკლამა დაემატება, ამ გვერდს და თარიღს წინასწარ განვაახლებთ.']]
    ]
  },
  en: {
    title: 'Privacy Policy | Five Weather',
    desc: 'What data 5amindi.ge uses, where it is kept and who receives it. No accounts, no ads, no cookies.',
    link: 'Privacy', back: '← Back to the app', h: 'Privacy Policy', updated: 'Last updated: 24 December 2026',
    short: ['No account or sign-up.', 'No ads and no cookies.', 'We do not sell data.', 'Your cities and settings stay on your device.'],
    shortH: 'In short',
    s: [
      ['Who we are', [`Five Weather (5amindi.ge) is a free weather web app from Georgia. For privacy questions, write to ${mail}.`]],
      ['Location', ['The app uses your location only when you tap the 📍 button and allow it in your browser. We round the coordinates to about 100 metres and use them only to get the weather and the name of the place. We do not track your location in the background.', 'You can search for a city by name instead, and you can withdraw the permission in your browser settings at any time.']],
      ['What is kept on your device', ['Your browser stores the selected place, favorites, settings (language, units, theme), recent forecasts for offline use, yr.no accuracy records and a list of notifications already shown.', 'We cannot see these records. To delete them, clear the data for 5amindi.ge in your browser settings.']],
      ['Who receives data', ['To get forecasts, your browser connects directly to the services below. As with any website, they can see your IP address and may keep it for a time for security (Open-Meteo and MET Norway: up to 90 days).', [
        `${L.om} — the coordinates of the place and your search text: forecasts, air quality, history, city search.`,
        `${L.met} — the coordinates of the place: forecasts.`,
        `${L.bdc} — coordinates, only when you use the 📍 button: the name of the place.`,
        `${L.gh} — website hosting.`,
        `${L.cf} — visit statistics and mail forwarding for ${EMAIL}.`]]],
      ['Statistics', ['Cloudflare Web Analytics shows us totals: number of visits, pages opened, country, browser, device type, where visitors came from and how fast pages loaded. It uses no cookies, and we cannot identify individual people.']],
      ['Notifications', ['Rain and severe weather notifications are on only if you agree. The selected place stays on your device, and your browser checks the Open-Meteo forecast from time to time. You can turn them off in the app settings (⚙).']],
      ['Sharing and email', ['The image you share is made on your device and is not sent to us.', 'If you email us, we use your address and message only to reply, and delete them on request.']],
      ['Your rights', [`You can ask what we hold about you and have it corrected or deleted: ${mail}. As there are no accounts, that is normally only your emails to us.`, `If you believe your rights have been violated, you can contact the ${a('https://pdps.ge', 'Personal Data Protection Service of Georgia')} or your local data protection authority.`]],
      ['Children', ['The app is for all ages, and we do not knowingly collect personal information from children.']],
      ['Changes', ['If something in the app changes, for example if ads are added, we will update this page and its date beforehand.']]
    ]
  },
  ru: {
    title: 'Политика конфиденциальности | Пять погод',
    desc: 'Какие данные использует 5amindi.ge, где они хранятся и кому передаются. Без аккаунтов, рекламы и cookie.',
    link: 'Конфиденциальность', back: '← Вернуться в приложение', h: 'Политика конфиденциальности', updated: 'Последнее обновление: 24 декабря 2026 г.',
    short: ['Аккаунт и регистрация не нужны.', 'Нет рекламы и cookie.', 'Мы не продаём данные.', 'Ваши города и настройки хранятся только на вашем устройстве.'],
    shortH: 'Коротко',
    s: [
      ['Кто мы', [`«Пять погод» (5amindi.ge) — бесплатное погодное веб-приложение из Грузии. По вопросам конфиденциальности пишите: ${mail}.`]],
      ['Местоположение', ['Приложение использует местоположение, только когда вы нажимаете кнопку 📍 и даёте разрешение в браузере. Мы округляем координаты примерно до 100 метров и используем их только для получения погоды и названия места. В фоне местоположение не отслеживается.', 'Вместо этого можно найти город по названию. Разрешение можно отозвать в настройках браузера в любой момент.']],
      ['Что хранится на вашем устройстве', ['Браузер хранит выбранное место, избранное, настройки (язык, единицы, тема), последние прогнозы для работы без интернета, записи о точности yr.no и список уже показанных уведомлений.', 'Мы не видим эти записи. Чтобы удалить их, очистите данные сайта 5amindi.ge в настройках браузера.']],
      ['Кому передаются данные', ['Чтобы получить прогноз, ваш браузер напрямую обращается к перечисленным ниже сервисам. Как и любой сайт, они видят ваш IP-адрес и могут временно хранить его в целях безопасности (Open-Meteo и MET Norway — до 90 дней).', [
        `${L.om} — координаты места и текст поиска: прогноз, качество воздуха, история, поиск города.`,
        `${L.met} — координаты места: прогноз.`,
        `${L.bdc} — координаты, только при нажатии кнопки 📍: название места.`,
        `${L.gh} — хостинг сайта.`,
        `${L.cf} — статистика посещений и пересылка почты ${EMAIL}.`]]],
      ['Статистика', ['Cloudflare Web Analytics показывает нам общие данные: число посещений, открытые страницы, страну, браузер, тип устройства, источник перехода и скорость загрузки. Он не использует cookie, и мы не можем узнать конкретного человека.']],
      ['Уведомления', ['Уведомления о дожде и опасной погоде включаются только с вашего согласия. Выбранное место остаётся на устройстве, а браузер время от времени сам проверяет прогноз Open-Meteo. Отключить их можно в настройках приложения (⚙).']],
      ['Публикация и почта', ['Картинка, которой вы делитесь, создаётся на вашем устройстве и нам не отправляется.', 'Если вы нам напишете, мы используем ваш адрес и письмо только для ответа и удалим их по просьбе.']],
      ['Ваши права', [`Вы можете узнать, какие данные о вас у нас есть, и попросить исправить или удалить их: ${mail}. Аккаунтов у нас нет, поэтому обычно это только ваша переписка с нами.`, `Если вы считаете, что ваши права нарушены, вы можете обратиться в ${a('https://pdps.ge', 'Службу защиты персональных данных Грузии')} или в надзорный орган своей страны.`]],
      ['Дети', ['Приложение подходит для любого возраста. Мы сознательно не собираем личную информацию детей.']],
      ['Изменения', ['Если в приложении что-то изменится, например появится реклама, мы заранее обновим эту страницу и её дату.']]
    ]
  }
};
