<p align="center">
  <img src="docs/mark.svg" width="96" height="96" alt="Trisys Keyboard Fixer for Chrome">
</p>

<h1 align="center">Trisys Keyboard Fixer for Chrome</h1>

<p align="center">A Chrome extension that turns text typed with the wrong keyboard layout back into the right language. A <a href="https://samyarahmadi.ir/#trisys">Trisys</a> product, by <a href="https://github.com/samyar-ahmadi">Samyar Ahmadi</a>.</p>
<p align="center" dir="rtl">افزونه‌ی کروم که متن تایپ‌شده با زبان اشتباه کیبورد را به زبان درست برمی‌گرداند. «تری‌سیس · اصلاح‌گر کیبورد (افزونه‌ی کروم)» محصولی از خانواده‌ی <a href="https://samyarahmadi.ir/#trisys">تری‌سیس</a>، ساخته‌ی <a href="https://github.com/samyar-ahmadi">سامیار احمدی</a>.</p>

<p align="center"><a href="#english">English</a> · <a href="#فارسی">فارسی</a> · <code>v0.2.2</code></p>

---

## English

### What it does

You typed «سلام» while the keyboard was on English, so the text came out as <code dir="ltr">sghl</code>. Select the text and click the floating «تبدیل» button next to it, press <code dir="ltr">Alt+Shift+C</code>, or use the right-click menu «تبدیل کیبورد», and it becomes «سلام». The direction is detected automatically: English to Persian or Persian to English.

The extension popup also converts pasted text and copies the result with one button. Conversion works inside inputs, textareas and contenteditable elements, as well as on the page itself.

### Why

Text typed on the wrong layout has to be deleted and typed again. This extension fixes the same text in place, without retyping.

### Run it

Requires Node.js 20 or newer.

<pre><code>npm install
npm test
npm run typecheck
npm run build</code></pre>

The build output is in <code>extension/dist</code>.

### Install in Chrome

1. Open <code>chrome://extensions</code>.
2. Turn on Developer mode.
3. Click "Load unpacked" and select the <code>extension/dist</code> folder.

### Use

1. Select text that was typed on the wrong layout.
2. A floating «تبدیل» button appears next to the text; click it. Or press <code>Alt+Shift+C</code>, or right-click and choose «تبدیل کیبورد».
3. To change the shortcut, open the extension options and click «تغییر میانبر در کروم». Chrome does not let an extension change its own shortcut, so this opens the Chrome shortcuts page.
4. In options you can change the conversion mode (auto, English to Persian, Persian to English) and the theme (system, light, dark).

Note: the extension listens for <code>Alt+Shift+C</code> inside pages itself. Chrome does not accept this combination as an extension command (the shortcut stays empty on the Chrome shortcuts page). To use another shortcut, set it on the Chrome shortcuts page. The popup also shows whether the extension is active in the current tab; if it says it is not, refresh that tab.

The extension runs on <code>http</code> and <code>https</code> pages. It does not run on Chrome's internal pages or the Chrome Web Store pages.

![Extension popup](docs/screenshot-popup.png)

![Options page](docs/screenshot-options.png)

### Stack

TypeScript, Vite, Manifest V3, Vitest, Chrome APIs (<code>storage</code>, <code>contextMenus</code>, <code>commands</code>, <code>tabs</code>, <code>scripting</code>), local Vazirmatn, Sora and JetBrains Mono fonts.

The conversion module in <code>packages/keyboard-core</code> is separate and has no browser dependency. The key map follows the Windows "Persian (Standard)" layout (ISIRI 9147) and covers both Shift layers.

### Version

<code>v0.2.2</code> · see [CHANGELOG.md](CHANGELOG.md).

---

<div dir="rtl">

## فارسی

### چه کاری می‌کند

مثلاً به‌جای «سلام» تایپ کرده‌اید <code dir="ltr">sghl</code>. متن را انتخاب می‌کنید و با دکمه‌ی شناور «تبدیل» کنار متن، یا میانبر <code dir="ltr">Alt+Shift+C</code>، یا منوی راست‌کلیک «تبدیل کیبورد»، به «سلام» تبدیل می‌شود. جهت تبدیل خودکار تشخیص داده می‌شود: انگلیسی به فارسی یا فارسی به انگلیسی.

پنجره‌ی افزونه هم هست: متن را می‌چسبانید، خروجی را می‌بینید و با یک دکمه کپی می‌کنید. تبدیل داخل <code dir="ltr">input</code>، <code dir="ltr">textarea</code> و بخش‌های قابل ویرایش صفحه، و همچنین روی خود صفحه کار می‌کند.

### چرا

وقتی کیبورد روی زبان اشتباه است، متن بی‌معنا می‌شود و باید دوباره تایپ شود. این افزونه همان متن را سر جایش برمی‌گرداند، بدون تایپ دوباره.

### اجرا

پیش‌نیاز: Node.js 20 یا جدیدتر.

<pre dir="ltr"><code>npm install
npm test
npm run typecheck
npm run build</code></pre>

خروجی ساخت در پوشه‌ی <code dir="ltr">extension/dist</code> است.

### نصب در کروم

1. در کروم به <code dir="ltr">chrome://extensions</code> بروید.
2. گزینه‌ی «حالت توسعه‌دهنده» را روشن کنید.
3. روی «بارگذاری بسته‌ی بازشده» بزنید و پوشه‌ی <code dir="ltr">extension/dist</code> را انتخاب کنید.

### استفاده

1. متنی را که با کیبورد اشتباه تایپ شده انتخاب کنید.
2. کنار متن یک دکمه‌ی شناور «تبدیل» ظاهر می‌شود؛ روی آن بزنید. یا <code dir="ltr">Alt+Shift+C</code> را بزنید، یا راست‌کلیک کنید و «تبدیل کیبورد» را انتخاب کنید.
3. برای تغییر میانبر، در صفحه‌ی تنظیمات افزونه روی «تغییر میانبر در کروم» بزنید. کروم اجازه نمی‌دهد افزونه میانبر خودش را عوض کند، پس این کار در صفحه‌ی میانبرهای کروم انجام می‌شود.
4. در صفحه‌ی تنظیمات می‌توانید روش تبدیل (خودکار، انگلیسی به فارسی، فارسی به انگلیسی) و پوسته (سیستم، روشن، تیره) را عوض کنید.

نکته: <code dir="ltr">Alt+Shift+C</code> داخل خود صفحه‌ها شنیده می‌شود. کروم این ترکیب را به‌عنوان میانبر افزونه ثبت نمی‌کند (در صفحه‌ی میانبرها خالی می‌ماند). اگر میانبر دیگری می‌خواهید، آن را از صفحه‌ی میانبرهای کروم بگذارید. پنجره‌ی افزونه هم نشان می‌دهد که در تب فعلی فعال است یا نه؛ اگر «فعال نیست» را دید، آن تب را رفرش کنید.

افزونه روی صفحه‌های <code dir="ltr">http</code> و <code dir="ltr">https</code> کار می‌کند. روی صفحه‌های داخلی کروم و صفحه‌های فروشگاه افزونه کار نمی‌کند.

![پنجره‌ی افزونه](docs/screenshot-popup.png)

![صفحه‌ی تنظیمات](docs/screenshot-options.png)

### پشته‌ی فنی

TypeScript، Vite، Manifest V3، Vitest، Chrome APIs (<code dir="ltr">storage</code>، <code dir="ltr">contextMenus</code>، <code dir="ltr">commands</code>، <code dir="ltr">tabs</code>، <code dir="ltr">scripting</code>)، فونت‌های Vazirmatn، Sora و JetBrains Mono به‌صورت محلی.

ماژول تبدیل در <code dir="ltr">packages/keyboard-core</code> جدا است و به مرورگر وابستگی ندارد. نقشه‌ی کلیدها بر پایه‌ی چیدمان «فارسی (استاندارد)» ویندوز (ISIRI 9147) است و هر دو لایه‌ی Shift را پوشش می‌دهد.

### نسخه

<code>v0.2.2</code> · تاریخچه در [CHANGELOG.md](CHANGELOG.md).

</div>

---

<p align="center"><a href="https://github.com/samyar-ahmadi"><b>Samyar Ahmadi</b></a> · <a href="https://www.linkedin.com/in/samyar-ahmadi">LinkedIn</a> · <a href="https://samyarahmadi.ir">samyarahmadi.ir</a></p>
