# Ứng dụng Android và iOS

Lớp vỏ [Capacitor](https://capacitorjs.com) mở thẳng bản web đang chạy. Sửa web hoặc nội dung trong DB thì ứng dụng có ngay, không cần phát hành lại. Chỉ phát hành lại khi đổi biểu tượng, quyền, tên miền hoặc nâng cấp Capacitor.

## Build trên GitHub Actions (không cần cài gì)

Vào **Actions → Ứng dụng di động → Run workflow**. Xong thì tải ở mục Artifacts:

- `thang-binh-android`: tệp APK, chép vào điện thoại Android để cài thử.
- `thang-binh-ios-simulator`: bản chạy trên máy ảo iPhone (Xcode).

Workflow cũng tự chạy mỗi khi push thay đổi trong thư mục `mobile/`.

## Build trên máy

Cần Node.js 24 trở lên. Android cần JDK 21 và Android SDK (`ANDROID_HOME`). iOS cần máy Mac có Xcode.

```sh
cd mobile
npm ci
npm run android:apk      # android/app/build/outputs/apk/debug/app-debug.apk
npm run android:bundle   # tệp .aab để đưa lên Google Play
npm run ios:open         # mở Xcode, chọn Team rồi Archive
```

Mở web khác thay vì bản chính thức: `APP_URL=https://ten-mien-moi npm run sync`. Đổi hẳn thì sửa `DEFAULT_APP_URL` trong `app-url.mjs`.

## Ký bản phát hành Android

Tạo khóa một lần, sao lưu cẩn thận: mất khóa thì không cập nhật được ứng dụng đã đăng.

```sh
keytool -genkeypair -v -keystore thang-binh.jks -alias thangbinh -keyalg RSA -keysize 2048 -validity 10000
```

Tạo `mobile/keystore.properties` (đã nằm trong `.gitignore`):

```properties
storeFile=thang-binh.jks
storePassword=...
keyAlias=thangbinh
keyPassword=...
```

Mỗi lần phát hành, tăng `versionCode` và `versionName` trong `android/app/build.gradle` (iOS: Build và Version trong Xcode).

## Trước khi đăng lên cửa hàng

- Mã ứng dụng là `vn.thangbinh.quetoi`. Muốn đổi thì đổi trước lần đăng đầu tiên, sau đó không đổi được.
- App Store có thể từ chối ứng dụng chỉ bọc lại web (mục 4.2). Nên nêu rõ phần định vị, bản đồ và lịch lễ hội khi gửi duyệt.
- Cả hai cửa hàng đều yêu cầu một trang chính sách quyền riêng tư.

## Đổi biểu tượng và màn hình chờ

Thay ảnh trong `resources/`, chạy `npx @capacitor/assets@4 generate --android --ios --assetPath resources`, rồi kiểm tra lại `mipmap-anydpi-v26/ic_launcher*.xml` vẫn dùng nền `@color/ic_launcher_background`.
