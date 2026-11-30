export interface StoredFile {
  /** Khoá lưu trữ tương đối, vd "2026/11/abc-anh.jpg" */
  key: string;
  /** URL tuyệt đối để truy cập công khai */
  url: string;
}

/** Interface lưu trữ file – hiện có LocalStorage, sau này thêm S3 / Cloudinary chỉ cần implement lại. */
export interface StorageDriver {
  save(key: string, data: Buffer): Promise<StoredFile>;
  remove(key: string): Promise<void>;
  urlFor(key: string): string;
}
