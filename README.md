# QalaFix

Мобильная платформа для жителей города: можно сообщить о городской проблеме (яма, неработающий фонарь, мусор), прикрепить фото и координаты, поддержать чужие обращения и следить за статусом решения. Администратор просматривает обращения, меняет статусы, пишет служебные комментарии и смотрит статистику.

Это учебный проект с возможным развитием в реальный продукт.

## Состояние

| Часть | Папка | Состояние |
|---|---|---|
| Backend (Java, Spring Boot, SQLite) | `backend/` | готов |
| Мобильное приложение (Flutter) | `mobile/` | не начато |
| Панель администратора (React) | `admin-panel/` | не начато |

Подробности: `docs/architecture.md`, `docs/api.md`, `docs/database.md`.

## Что нужно для запуска backend

- Java 25 (проверка: `java -version`)
- Maven 3.9 или новее (проверка: `mvn -version`)

## Настройка секретов

Секреты хранятся в переменных окружения Windows, а не в файлах проекта. Выполните один раз в PowerShell.

Ключ подписи токенов (случайный):

```powershell
$bytes = New-Object byte[] 48; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes); [Environment]::SetEnvironmentVariable("QALAFIX_JWT_SECRET", [Convert]::ToBase64String($bytes), "User")
```

Администратор (необязательно; пароль не короче 12 символов, при вводе он не виден):

```powershell
$sec = Read-Host "Пароль администратора" -AsSecureString
$plain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
[Environment]::SetEnvironmentVariable("QALAFIX_ADMIN_PASSWORD", $plain, "User")
[Environment]::SetEnvironmentVariable("QALAFIX_ADMIN_EMAIL", "admin@qalafix.local", "User")
```

После этого закройте и снова откройте PowerShell, чтобы переменные подхватились.

## Запуск

```powershell
cd backend
mvn spring-boot:run
```

Сервер слушает порт 8080. Проверка:

```powershell
Invoke-RestMethod http://localhost:8080/api/v1/health
```

Ответ: `status ok`. При первом запуске создаются файл базы `backend/qalafix.db`, шесть начальных категорий и (если заданы переменные) администратор.

## Тесты

```powershell
cd backend
mvn test
```

Тесты используют отдельную базу и ненастоящие ключи, настоящие данные не затрагиваются.

## Что не попадает в Git

Файл `.gitignore` исключает базу данных (`*.db`), папку сборки `target/`, загруженные фото (`backend/uploads/`), файлы `.env` и служебные папки редакторов. Секреты в репозиторий попадать не должны.

## Структура проекта

```text
QALA-FIX/
|-- backend/        сервер (Java, Spring Boot)
|-- mobile/         мобильное приложение (Flutter), пока пусто
|-- admin-panel/    панель администратора (React), пока пусто
|-- docs/           документация
|-- .gitignore
+-- README.md
```