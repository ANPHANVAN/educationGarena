/** L1/L2 Toán — BA chốt `10`. L2 chỉ 3 chủ đề lớp 12 nặng nhất. */

export type MathTopicSeed = {
  code: string;
  name: string;
  depth: 1 | 2;
  parentCode?: string;
  elective?: boolean;
};

export const MATH_TOPICS: MathTopicSeed[] = [
  { code: 'm10_pt_bpt', name: 'Phương trình & bất phương trình', depth: 1 },
  { code: 'm10_he_bpt_2an', name: 'Hệ bất phương trình bậc nhất hai ẩn', depth: 1 },
  { code: 'm10_to_hop', name: 'Đại số tổ hợp', depth: 1 },
  { code: 'm10_xs_co_dien', name: 'Xác suất cổ điển (mở đầu)', depth: 1 },
  { code: 'm10_thong_ke', name: 'Thống kê (mở đầu)', depth: 1 },
  { code: 'm10_luong_giac_cb', name: 'Lượng giác cơ bản', depth: 1 },
  { code: 'm10_hh_phang', name: 'Hình học phẳng', depth: 1 },
  { code: 'm10_hhkg_mo_dau', name: 'Hình học không gian mở đầu', depth: 1 },

  { code: 'm11_luong_giac', name: 'Lượng giác', depth: 1 },
  { code: 'm11_day_so_csc_csn', name: 'Dãy số – CSC – CSN', depth: 1 },
  { code: 'm11_gioi_han', name: 'Giới hạn', depth: 1 },
  { code: 'm11_mu_logarit', name: 'Hàm số mũ và logarit', depth: 1 },
  { code: 'm11_dao_ham', name: 'Đạo hàm', depth: 1 },
  { code: 'm11_hhkg_song_song', name: 'HHKG — quan hệ song song', depth: 1 },
  { code: 'm11_hhkg_vuong_goc', name: 'HHKG — quan hệ vuông góc / thuần túy', depth: 1 },
  { code: 'm11_thong_ke', name: 'Thống kê', depth: 1 },
  { code: 'm11_xs_co_dien', name: 'Xác suất cổ điển', depth: 1 },
  {
    code: 'm11_lt_do_thi',
    name: 'Lý thuyết đồ thị',
    depth: 1,
    elective: true,
  },

  { code: 'm12_khao_sat_ham_so', name: 'Ứng dụng đạo hàm / khảo sát hàm số', depth: 1 },
  { code: 'm12_nguyen_ham_tich_phan', name: 'Nguyên hàm – Tích phân – Ứng dụng', depth: 1 },
  { code: 'm12_oxyz', name: 'Hình học tọa độ Oxyz', depth: 1 },
  { code: 'm12_xs_co_dk', name: 'Xác suất có điều kiện', depth: 1 },
  { code: 'm12_thong_ke_nang', name: 'Thống kê (số đặc trưng / nâng)', depth: 1 },
  { code: 'm12_toan_thuc_te', name: 'Toán thực tế / tối ưu', depth: 1 },

  { code: 'm12_khao_sat_ham_so__don_dieu', name: 'Đơn điệu', depth: 2, parentCode: 'm12_khao_sat_ham_so' },
  { code: 'm12_khao_sat_ham_so__cuc_tri', name: 'Cực trị', depth: 2, parentCode: 'm12_khao_sat_ham_so' },
  { code: 'm12_khao_sat_ham_so__gtln_gtnn', name: 'GTLN – GTNN', depth: 2, parentCode: 'm12_khao_sat_ham_so' },
  { code: 'm12_khao_sat_ham_so__tiem_can', name: 'Tiệm cận', depth: 2, parentCode: 'm12_khao_sat_ham_so' },
  { code: 'm12_khao_sat_ham_so__do_thi', name: 'Đồ thị & điểm đặc biệt', depth: 2, parentCode: 'm12_khao_sat_ham_so' },
  { code: 'm12_khao_sat_ham_so__tiep_tuyen', name: 'Tiếp tuyến / tiếp xúc', depth: 2, parentCode: 'm12_khao_sat_ham_so' },
  { code: 'm12_khao_sat_ham_so__tuong_giao', name: 'Tương giao đồ thị', depth: 2, parentCode: 'm12_khao_sat_ham_so' },
  { code: 'm12_khao_sat_ham_so__thuc_te', name: 'Bài toán thực tế gắn hàm số', depth: 2, parentCode: 'm12_khao_sat_ham_so' },

  { code: 'm12_nguyen_ham_tich_phan__nguyen_ham', name: 'Nguyên hàm cơ bản', depth: 2, parentCode: 'm12_nguyen_ham_tich_phan' },
  { code: 'm12_nguyen_ham_tich_phan__tich_phan', name: 'Tích phân xác định', depth: 2, parentCode: 'm12_nguyen_ham_tich_phan' },
  { code: 'm12_nguyen_ham_tich_phan__dien_tich', name: 'Diện tích hình phẳng', depth: 2, parentCode: 'm12_nguyen_ham_tich_phan' },
  { code: 'm12_nguyen_ham_tich_phan__the_tich', name: 'Thể tích khối quay', depth: 2, parentCode: 'm12_nguyen_ham_tich_phan' },
  { code: 'm12_nguyen_ham_tich_phan__thuc_te', name: 'Ứng dụng thực tế tích phân', depth: 2, parentCode: 'm12_nguyen_ham_tich_phan' },

  { code: 'm12_oxyz__vecto', name: 'Vectơ & tọa độ điểm', depth: 2, parentCode: 'm12_oxyz' },
  { code: 'm12_oxyz__mat_phang', name: 'Phương trình mặt phẳng', depth: 2, parentCode: 'm12_oxyz' },
  { code: 'm12_oxyz__duong_thang', name: 'Phương trình đường thẳng', depth: 2, parentCode: 'm12_oxyz' },
  { code: 'm12_oxyz__mat_cau', name: 'Mặt cầu', depth: 2, parentCode: 'm12_oxyz' },
  { code: 'm12_oxyz__goc_khoang_cach', name: 'Góc – khoảng cách', depth: 2, parentCode: 'm12_oxyz' },
  { code: 'm12_oxyz__min_max', name: 'Min/max / thực tế Oxyz', depth: 2, parentCode: 'm12_oxyz' },
];
