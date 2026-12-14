# Премахване на бавното api.php от зареждането

Измерването в браузъра показа около 1,5 минути изчакване преди отговора на `api.php` и само 144 ms за самото изтегляне. Новият интерфейс използва директно `data/snapshot.json`. Това избягва изпълнението на PHP на хостинга; не гарантира време за отговор при претоварване на самия уеб сървър.

## Ред на промяната за текущия сайт

### 1. Обновете кода на Ubuntu

```bash
sudo git -C /opt/sofia-garden-finder pull --ff-only
```

### 2. Създайте публичната папка в GoogieHost

В File Manager създайте:

```
/home/kfnpygwz/domains/sofia-garden-finder.com/public_html/data/
```

Качете в нея `.htaccess` от `public_html/data/.htaccess` в хранилището. Копирайте **последния работещ** `snapshot.json` от `little-steps-private/data` в новата папка. Старият сайт остава работещ, докато се извършва миграцията. Не местете частните скриптове или пароли там.

### 3. Променете FTP папката

В FTP Management редактирайте акаунта `ivan@sofia-garden-finder.com` и задайте Server Path:

```
/home/kfnpygwz/domains/sofia-garden-finder.com/public_html/data/
```

В `/etc/little-steps.env` на Ubuntu оставете същия FTP потребител, hostname и парола. Тъй като коренът на акаунта вече е новата папка, използвайте:

```ini
FTP_REMOTE_DIR=/
```

За системен FTP акаунт с корен `/home/kfnpygwz/` вместо това използвайте `FTP_REMOTE_DIR=/domains/sofia-garden-finder.com/public_html/data`.

### 4. Проверете качването преди смяната на интерфейса

```bash
sudo systemctl start little-steps.service
sudo journalctl -u little-steps.service --since "5 minutes ago" --no-pager
```

При вече завършен дневен цикъл локалните данни се качват повторно, без ново събиране. Изчакайте `FTPS snapshot published and transfer checksum verified`.

Отворете `http://sofia-garden-finder.com/data/snapshot.json` (или HTTPS, ако е настроен). Трябва да виждате JSON с `rows`, `details` и `checkedAt`. Ако домейнът още не е регистриран, остава нужен вашият локален hosts запис.

### 5. Сменете JavaScript файла на хостинга

Качете новия `public_html/assets/app.js` от GitHub във `public_html/assets/app.js` на GoogieHost. Не е необходима промяна на дизайна или `index.html`.

Презаредете с **Ctrl+F5**. В Developer Tools → Network трябва да се вижда **`snapshot.json`**, а не `api.php`, като заявка за резултатите. Проверете датите под заведенията и бутоните за филтриране.

### 6. След миграцията

Съществуващият Ubuntu timer продължава да работи без промяна на графика. Потвърдете:

```bash
systemctl list-timers little-steps.timer --all
```

Не стартирайте стария cron колектор на GoogieHost паралелно: той пише в частната папка и няма да обновява публичния snapshot. Ако все още използвате `api.php` за друг клиент, частният му набор вече няма да се актуализира от пренасочения FTP акаунт.

Връщане назад при нужда: възстановете предишния `assets/app.js` и предишната FTP папка. Не е нужно да изтривате старите данни при миграцията.
