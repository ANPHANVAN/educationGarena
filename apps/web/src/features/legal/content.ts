import { CONSENT_DOCUMENTS } from '@educational-arena/shared';

export type LegalDocumentContent = {
  title: string;
  version: string;
  summary: string;
  sections: { heading: string; points: string[] }[];
};

export const TERMS_OF_SERVICE: LegalDocumentContent = {
  title: 'Điều khoản sử dụng',
  version: CONSENT_DOCUMENTS.TERMS.version,
  summary:
    'Khi tạo tài khoản hoặc sử dụng Educational Arena, bạn đồng ý với các điều khoản dưới đây. Educational Arena là sản phẩm luyện tập và thi thử độc lập, không thuộc Bộ Giáo dục và Đào tạo.',
  sections: [
    {
      heading: '1. Tài khoản',
      points: [
        'Bạn chịu trách nhiệm giữ bí mật mật khẩu và mọi hoạt động diễn ra dưới tài khoản của mình.',
        'Thông tin đăng ký cần chính xác. Học sinh dưới 18 tuổi nên được phụ huynh hoặc người giám hộ đồng ý trước khi sử dụng.',
        'Chúng tôi có thể khóa tài khoản vi phạm điều khoản hoặc gây hại cho người dùng khác.',
      ],
    },
    {
      heading: '2. Nội dung do giáo viên nhập',
      points: [
        'Giáo viên tự chịu trách nhiệm về bản quyền của câu hỏi, đề và tài liệu mình đưa lên.',
        'Không đăng nội dung sao chép trái phép từ sách, trang web hoặc đề của đơn vị khác.',
        'Khi nhận được thông báo vi phạm bản quyền hợp lệ, chúng tôi sẽ gỡ nội dung liên quan.',
      ],
    },
    {
      heading: '3. Đề luyện và kết quả',
      points: [
        'Đề luyện được soạn theo cấu trúc đề TN THPT, không phải đề thi chính thức và không có giá trị thay thế kỳ thi.',
        'Điểm số trên hệ thống chỉ dùng để tham khảo, không cam kết kết quả thi thật.',
      ],
    },
    {
      heading: '4. Thay đổi điều khoản',
      points: [
        'Khi điều khoản thay đổi, phiên bản mới được ghi ở đầu trang và bạn sẽ được đề nghị đồng ý lại.',
      ],
    },
  ],
};

export const PRIVACY_POLICY: LegalDocumentContent = {
  title: 'Chính sách bảo mật',
  version: CONSENT_DOCUMENTS.PRIVACY.version,
  summary:
    'Chúng tôi chỉ thu thập dữ liệu cần cho việc luyện tập và quản lý lớp học, và không bán hay chia sẻ dữ liệu học sinh cho bên thứ ba.',
  sections: [
    {
      heading: '1. Dữ liệu thu thập',
      points: [
        'Thông tin tài khoản: email, tên hiển thị, mật khẩu đã được mã hóa một chiều.',
        'Khi đăng nhập bằng Google: mã định danh tài khoản Google, email và tên hiển thị.',
        'Dữ liệu học tập: bài làm, điểm, thời gian làm bài, lớp tham gia.',
        'Không thu thập CCCD, hình ảnh khuôn mặt hay dữ liệu sinh trắc học.',
      ],
    },
    {
      heading: '2. Mục đích sử dụng',
      points: [
        'Đăng nhập, chấm điểm và hiển thị kết quả cho học sinh và giáo viên của lớp.',
        'Gửi email cần thiết cho tài khoản, ví dụ liên kết đặt lại mật khẩu.',
      ],
    },
    {
      heading: '3. Lưu trữ và bảo vệ',
      points: [
        'Phiên đăng nhập lưu bằng cookie httpOnly; mật khẩu không bao giờ được lưu ở dạng đọc được.',
        'Chỉ người có quyền trong hệ thống mới xem được dữ liệu học tập của lớp mình quản lý.',
      ],
    },
    {
      heading: '4. Quyền của bạn',
      points: [
        'Bạn có thể xem và sửa tên hiển thị trong trang hồ sơ.',
        'Bạn có thể yêu cầu xóa tài khoản và dữ liệu học tập qua email hỗ trợ.',
      ],
    },
  ],
};
