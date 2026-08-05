# SAP CAP Project - Bookshop
 
 
## 1. Cách chạy project
 
 
### Cài đặt dependency
 
 
```bash
 
npm install
 
```
 
 
### Khởi động CAP Server
  
```bash
 
cds watch
 
```
 
 
Trong môi trường máy cá nhân, lap của em project được chạy bằng:
 
 
```bash
 
npm run start
 
```
 
 
Sau khi chạy thành công, truy cập:
 
 
```text
 
http://localhost:4004
 
```
 
 
Metadata OData:
 
 
```text
 
http://localhost:4004/odata/v4/admin/$metadata
 
```
 
 
---
 
 
## 2. Các Entity
 
 
### Authors
 
 
Lưu thông tin tác giả.
 
 
```cds
 
entity Authors {
 
    key ID : Integer;
 
    name   : String;
 
}
 
```
 
 
Dữ liệu mẫu:
 
 
```text
 
101 - Emily Brontë
 
107 - Charlotte Brontë
 
150 - Edgar Allan Poe
 
170 - Richard Carpenter
 
```
 
 
---
 
 
### Books
 
 
Lưu thông tin sách.
 
 
```cds
 
entity Books {
 
    key ID        : Integer;
 
    title         : String;
 
    descr         : String;
 
    stock         : Integer;
 
    price         : Decimal;
 
    author        : Association to Authors;
 
    genre         : Association to Genres;
 
    currency      : Association to Currencies;
 
}
 
```
 
 
Dữ liệu mẫu:
 
 
```text
 
201 - Wuthering Heights
 
222 - Hello World
 
251 - The Raven
 
252 - Eleonora
 
271 - Catweazle
 
```
 
 
---
 
 
### Genres
 
 
Lưu thông tin thể loại sách.
 
 
```cds
 
entity Genres {
 
    key ID : Integer;
 
    name   : String;
 
    descr  : String;
 
}
 
```
 
 
Dữ liệu mẫu:
 
 
```text
 
11 - Drama
 
13 - Fantasy
 
15 - Romance
 
16 - Mystery
 
```
 
 
---
 
 
### Currencies
 
 
Lưu thông tin đơn vị tiền tệ.
 
 
```cds
 
entity Currencies {
 
    key code : String(3);
 
    name     : String;
 
}
 
```
 
 
Entity này được sử dụng trong Books thông qua association:
 
 
```cds
 
currency : Association to Currencies;
 
```
 
 
---
 
 
## 3. Quan hệ giữa các Entity
 
 
### Authors - Books
 
 
Một tác giả có thể viết nhiều sách.
 
 
```text
 
Authors (1)
 
    |
 
    +------< Books (N)
 
```
 
 
Thông qua:
 
 
```cds
 
author : Association to Authors;
 
```
 
 
---
 
 
### Genres - Books
 
 
Một thể loại có thể chứa nhiều sách.
 
 
```text
 
Genres (1)
 
    |
 
    +------< Books (N)
 
```
 
 
Thông qua:
 
 
```cds
 
genre : Association to Genres;
 
```
 
 
---
 
 
### Currencies - Books
 
 
Một đơn vị tiền tệ có thể được sử dụng cho nhiều sách.
 
 
```text
 
Currencies (1)
 
      |
 
      +------< Books (N)
 
```
 
 
Thông qua:
 
 
```cds
 
currency : Association to Currencies;
 
```
 
 
---
## 4. Các API đã tạo trong file `.http`:
 
 
```http
 
@serve = http://localhost:4004/odata/v4/admin
 
```
 
 
### Lấy danh sách Books
 
 
```http
 
GET {{serve}}/Books
 
```
 
 
---
 
 
### Lấy chi tiết một Book
 
 
```http
 
GET {{serve}}/Books(201)
 
```
 
 
---
 
 
### Lấy danh sách Authors
 
 
```http
 
GET {{serve}}/Authors
 
```
 
 
---
 
 
### Lấy danh sách Genres
 
 
```http
 
GET http://localhost:4004/odata/v4/admin/Genres
 
```
 
 
---
 
 
### Lọc dữ liệu theo ID
 
 
```http
 
GET {{serve}}/Books?$filter=ID eq 201
 
```
 
 
---
 
 
### Chỉ lấy một số trường
 
 
```http
 
GET {{serve}}/Books(222)?$select=ID,title,price
 
```
 
 
---
 
 
### Lấy dữ liệu liên kết (Expand)
 
 
Lấy thông tin Book kèm Author:
 
 
```http
 
GET {{serve}}/Books(222)?$expand=author
 
```
 
 
---
 
 
### Tạo mới Book
 
 
```http
 
POST {{serve}}/Books
 
Content-Type: application/json
 
```
 
 
Body:
 
 
```json
 
{
 
  "ID": 222,
 
  "title": "Heights",
 
  "author_ID": 101,
 
  "genre_ID": 11,
 
  "stock": 12,
 
  "price": 20.05,
 
  "currency_code": "USD"
 
}
 
```
 
 
---
 
 
### Cập nhật Book
 
 
```http
 
PATCH {{serve}}/Books(222)
 
Content-Type: application/json
 
```
 
 
Body:
 
 
```json
 
{
 
  "title": "Hello World",
 
  "currency_code": "USD"
 
}
 
```
 
 
---
 
 
### Cập nhật giá sách
 
 
```http
 
PATCH {{serve}}/Books(201)
 
```
 
 
Body:
 
 
```json
 
{
 
  "price": 10.05,
 
  "currency_code": "USD"
 
}
 
```
 
 
---
 
 
### Sắp xếp giảm dần theo giá
 
 
```http
 
GET {{serve}}/Books?$orderby=price desc
 
```
 
 
---
 
 
### Sắp xếp tăng dần theo giá
 
 
```http
 
GET {{serve}}/Books?$orderby=price asc
 
```
 
 
---
 
 
### Xóa Book
 
 
```http
 
DELETE {{serve}}/Books(207)
 
```
 
 
---
 
 
### Kiểm tra sau khi xóa
 
 
```http
 
GET {{serve}}/Books(207)
 
```
 
 
---
 
 
## 5. Ouput hôm nay:
 
 
- Tạo và expose thành công OData V4 Service bằng SAP CAP.
 
- Xây dựng các entity: Authors, Books, Genres và Currencies.
 
- Thiết lập Association giữa các entity.
 
- Thực hiện thành công các thao tác CRUD trên entity Books.
 
- Thực hiện các truy vấn OData:
 
  - `$filter`
 
  - `$select`
 
  - `$expand`
 
  - `$orderby`
 
- Kiểm thử toàn bộ API bằng file `.http`.