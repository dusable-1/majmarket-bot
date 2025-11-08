// bot.js
import { Telegraf, Markup } from 'telegraf';
import 'dotenv/config';

const { BOT_TOKEN, WEBAPP_URL, SUPPORT_FORM_URL } = process.env;

/* ---------- проверки окружения ---------- */
if (!BOT_TOKEN) {
  console.error('❌ BOT_TOKEN отсутствует в .env');
  process.exit(1);
}
if (!WEBAPP_URL) {
  console.warn('⚠️ WEBAPP_URL отсутствует — кнопка открытия мини-приложения будет скрыта');
}
if (!SUPPORT_FORM_URL) {
  console.warn('⚠️ SUPPORT_FORM_URL отсутствует — /support не даст ссылку на форму');
}

/* ---------- тексты ---------- */
const FAQ_TEXT = [
  '📌 *Часто задаваемые вопросы (FAQ)*',
  '',
  '💰 *Платежи и MJT*',
  '• Что такое MJT? → внутренняя валюта MajMarket.',
  '• Возврат MJT? → при отмене сделки или решении модератора.',
  '• Комиссия? → 3% удерживается из выплаты продавцу.',
  '• Где хранится баланс? → внутри мини-приложения (WebApp).',
  '',
  '🔒 *Безопасность сделок*',
  '• Поток: Покупатель блокирует → получает товар → подтверждает → продавец получает выплату.',
  '• Продавец самопокупку совершить не может — запрещено.',
  '• Нет передачи товара — открывай спор.',
  '',
  '⚠️ *Обман, споры и доказательства*',
  '• Обман: невыдача товара, несоответствие описанию, подделка доказательств.',
  '• Доказательства: скриншоты, видео, логи чата/передачи.',
  '• Как открыть спор? → на экране сделки кнопка «Открыть спор».',
  '',
  '🪙 *Продажа товаров*',
  '• Разрешены только цифровые товары/услуги/игровые предметы.',
  '• Запрещены аккаунты, читы, вредоносное ПО, чужие материалы.',
  '• Реальные вещи — запрещены.',
  '',
  '🧾 *Аккаунт*',
  '• Почему «Гость»? → открой мини-приложение через бота (кнопка в /start).',
  '• Username берётся из Telegram.',
  '',
  '📞 *Поддержка*',
  '• /support — форма для связи с модераторами.',
].join('\n');

const RULES_TEXT = [
  '📘 *Правила и Политика использования*',
  '',
  '1) Общие положения',
  'MajMarket — платформа для безопасной торговли цифровыми товарами и услугами.',
  '',
  '2) Обязанности пользователя',
  '• Давать достоверное описание товара;',
  '• Передавать товар после блокировки средств;',
  '• Не совершать мошенничество;',
  '• Соблюдать правила игровых серверов.',
  '',
  '3) Запрещено',
  '❌ Продажа читов, взломанного ПО, аккаунтов;',
  '❌ Реальные товары/услуги;',
  '❌ Несанкционированный доступ к данным;',
  '❌ Любые нарушения правил RP-серверов.',
  '',
  '4) Сделки и оплата',
  '• Все платежи проходят через эскроу;',
  '• Комиссия платформы — 3%;',
  '• Выплата продавцу — после подтверждения покупателем.',
  '',
  '5) Споры',
  '• Любая сторона может открыть спор;',
  '• Обязательны доказательства (скрины/видео/логи);',
  '• Решение модератора — окончательное.',
  '',
  '6) Ответственность',
  'Платформа не отвечает за блокировки на серверах, потери вне MajMarket, действия сторон вне сделок.',
  '',
  '7) Конфиденциальность',
  'Используем только Telegram ID для сделок и уведомлений. Данные не передаются третьим лицам.',
  '',
  '8) Поддержка',
  'Команда /support или форма поддержки.',
].join('\n');

/* ---------- инициализация бота ---------- */
const bot = new Telegraf(BOT_TOKEN);

/* команды для меню Telegram */
async function setCommands() {
  try {
    await bot.telegram.setMyCommands([
      { command: 'start',   description: 'Открыть MajMarket' },
      { command: 'faq',     description: 'Частые вопросы' },
      { command: 'rules',   description: 'Правила и политика' },
      { command: 'support', description: 'Поддержка' }
    ]);
  } catch {}
}

/* ---------- handlers ---------- */

// /start — привет + кнопки
bot.start(async (ctx) => {
  try {
    const keyboard = [];
    if (WEBAPP_URL) keyboard.push([Markup.button.webApp('🚀 Открыть MajMarket', WEBAPP_URL)]);
    if (SUPPORT_FORM_URL) keyboard.push([Markup.button.url('🆘 Поддержка', SUPPORT_FORM_URL)]);
    keyboard.push([
      Markup.button.callback('📘 Правила', 'open_rules'),
      Markup.button.callback('❓ FAQ', 'open_faq')
    ]);

    await ctx.reply('Добро пожаловать в MajMarket! Выберите действие:', Markup.inlineKeyboard(keyboard));
    if (WEBAPP_URL) {
      await ctx.reply('Быстрый доступ:',
        { reply_markup: { keyboard: [[{ text: '🚀 Открыть MajMarket', web_app: { url: WEBAPP_URL } }]], resize_keyboard: true } }
      );
    }
  } catch (e) {
    console.error('Ошибка в /start:', e);
  }
});

// /faq — основной FAQ
bot.command('faq', (ctx) => {
  ctx.reply(FAQ_TEXT, { parse_mode: 'Markdown' });
});

// /rules — правила и политика
bot.command('rules', (ctx) => {
  ctx.reply(RULES_TEXT, { parse_mode: 'Markdown' });
});

// /support — ссылка на форму
bot.command('support', (ctx) => {
  if (!SUPPORT_FORM_URL) {
    return ctx.reply('Ссылка на форму поддержки временно недоступна. Попробуйте позже.');
  }
  return ctx.reply(
    'Нужна помощь? Открой форму — модераторы свяжутся с вами.',
    Markup.inlineKeyboard([[Markup.button.url('Открыть форму поддержки', SUPPORT_FORM_URL)]])
  );
});

// Кнопки из /start
bot.action('open_faq', (ctx) => ctx.editMessageText(FAQ_TEXT, { parse_mode: 'Markdown' }).catch(()=>{}));
bot.action('open_rules', (ctx) => ctx.editMessageText(RULES_TEXT, { parse_mode: 'Markdown' }).catch(()=>{}));

// Утилита: показать chat_id
bot.command('id', (ctx) => ctx.reply(`Ваш chat_id: ${ctx.chat.id}`));

/* ---------- запуск ---------- */
(async function main() {
  await setCommands();
  await bot.launch();
  console.log('✅ MajMarket bot started');
})();

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));