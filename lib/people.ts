import { mediaUrl } from "@/lib/media";
export type Source = { title: string; url?: string };

export type Person = {
  slug: string;
  name: string;
  years: string;
  role: string;
  summary: string;
  bio: { heading?: string; text: string }[];
  photo?: string;
  photoCredit?: string;
  note?: string;
  gallery?: { src: string; caption: string }[];
  sources: Source[];
};

export const people: Person[] = [
  {
    slug: "nguyen-tieu-la",
    name: "Tiểu La Nguyễn Thành",
    years: "1863 – 1911",
    role: "Nhà yêu nước, lãnh tụ phong trào Duy Tân",
    summary:
      "Một trong những người sáng lập và linh hồn của Duy Tân hội, bị thực dân Pháp đày ra Côn Đảo và mất tại đây năm 1911.",
    bio: [
      {
        heading: "Thời niên thiếu",
        text: "Tiểu La Nguyễn Thành — tên thật là Nguyễn Thành, còn được biết đến với các tên hiệu Nguyễn Hàm, Nam Thạnh — sinh năm 1863 tại làng Thạnh Mỹ, phủ Thăng Bình, tỉnh Quảng Nam (nay thuộc xã Bình Quý, huyện Thăng Bình). Ông xuất thân trong một gia đình khoa bảng của đất Quảng, vùng đất vốn nổi tiếng với truyền thống hiếu học và tinh thần yêu nước mạnh mẽ cuối thế kỷ 19. Theo một số nguồn, chính nền tảng gia đình và môi trường văn hóa Quảng Nam đã hun đúc nên chí hướng dấn thân vì nước của ông từ rất sớm.",
      },
      {
        heading: "Con đường yêu nước: Nghĩa hội Cần Vương",
        text: "Cuối thập niên 1880, khi phong trào Cần Vương chống Pháp bùng nổ khắp Trung Kỳ theo chiếu Cần Vương của vua Hàm Nghi, Nguyễn Thành tham gia Nghĩa hội Quảng Nam — một trong những lực lượng kháng chiến mạnh ở miền Trung, ban đầu do Trần Văn Dư khởi xướng và sau đó được Nguyễn Duy Hiệu kế tục lãnh đạo. Trong tổ chức này, ông giữ vai trò một trong những tướng lĩnh, cộng sự thân tín, góp phần vào các hoạt động chống Pháp của Nghĩa hội tại Quảng Nam giai đoạn 1885–1887. Khi phong trào bị đàn áp và tan rã, tinh thần đấu tranh của ông không lụi tắt mà chuyển hóa sang một hình thức vận động mới, mang màu sắc duy tân hơn.",
      },
      {
        heading: "Linh hồn của Duy Tân hội",
        text: "Bước sang đầu thế kỷ 20, Nguyễn Thành trở thành một trong những nhân vật trung tâm của phong trào yêu nước theo khuynh hướng mới. Khoảng năm 1903, ông bắt đầu liên kết chặt chẽ với Phan Bội Châu. Đầu năm 1904, tại chính quê nhà ông ở Quảng Nam, khoảng hai mươi nhân sĩ yêu nước đã họp mặt và quyết định thành lập Duy Tân hội, với mục tiêu đánh đuổi thực dân Pháp, khôi phục độc lập dân tộc theo đường lối cải cách, canh tân đất nước. Nguyễn Thành, cùng Phan Bội Châu và Phan Châu Trinh, trở thành những người khởi xướng và rường cột của tổ chức này, tham gia vận động tài chính, xây dựng cơ sở và hậu thuẫn cho phong trào Đông Du — chủ trương đưa thanh niên Việt Nam sang Nhật Bản du học để chuẩn bị lực lượng canh tân đất nước.",
      },
      {
        heading: "Những năm cuối đời",
        text: "Phong trào yêu nước đầu thế kỷ 20 ở Trung Kỳ, trong đó có các hoạt động liên quan đến Duy Tân hội, dần bị chính quyền thực dân Pháp để ý và trấn áp gắt gao. Năm 1908, trong một đợt đàn áp quy mô nhắm vào giới hoạt động yêu nước, Nguyễn Thành bị bắt giữ và đày ra nhà tù Côn Lôn (Côn Đảo). Tại đây, ông qua đời vào ngày 11 tháng 11 năm 1911, kết thúc cuộc đời tận hiến cho sự nghiệp giải phóng dân tộc.",
      },
      {
        heading: "Di sản",
        text: "Tên tuổi Tiểu La Nguyễn Thành được người đời sau ghi nhớ như một trong những người đặt nền móng cho phong trào Duy Tân — bước chuyển quan trọng trong tư duy cứu nước của các sĩ phu Việt Nam, từ đấu tranh vũ trang truyền thống sang con đường canh tân, kết hợp vận động quốc tế. Ngày nay, tên ông được đặt cho nhiều con đường và trường học tại Quảng Nam và Đà Nẵng.",
      },
    ],
    photo: mediaUrl("/images/nguyen-tieu-la.png"),
    photoCredit: "Ảnh tư liệu lịch sử.",
    sources: [
      { title: "Wikipedia (tiếng Anh), mục từ \"Nguyễn Thành\" (Tiểu La)" },
      { title: "Tuổi Trẻ, loạt bài \"Đất Quảng với phong trào Duy Tân\"" },
      { title: "VnExpress, \"Hai ngôi mộ bị xiềng ở Đà Nẵng\"" },
      { title: "Nguyễn Q. Thắng, sách \"Tiểu La Nguyễn Thành\" (2019)" },
    ],
  },
  {
    slug: "nguyen-tao",
    name: "Nguyễn Tạo",
    years: "1821 – 1891",
    role: "Cử nhân, Đốc học Quảng Nam",
    summary:
      "Cử nhân năm 1846, làm quan ở nhiều nơi và từng giữ chức Đốc học Quảng Nam; cùng cụ Hà Đình Nguyễn Thuật vận động xây cầu Hà Kiều và công trình thủy lợi ở quê Hà Lam.",
    bio: [
      {
        heading: "Đường khoa cử",
        text: "Nguyễn Tạo người làng Hà Lam, nay thuộc xã Thăng Bình. Theo bảng tiểu sử đặt ở lăng mộ của ông, ông sinh năm 1821. Từ nhỏ ông đã nổi tiếng học giỏi, và năm Thiệu Trị thứ 6 (1846) đỗ cử nhân. Cùng thời với ông, người làng còn có cụ Hà Đình Nguyễn Thuật (1842 – 1911), đỗ phó bảng và sau làm đến Đông Các Đại học sĩ.",
      },
      {
        heading: "Làm quan nhiều nơi",
        text: "Cũng theo bảng tiểu sử ấy, ông ra làm quan dưới triều Tự Đức và đi qua nhiều địa phương: tri phủ ở Bình Định (khoảng năm 1865), lãnh chức Án sát sứ Hải Dương (khoảng năm 1869), rồi trở về Quảng Nam làm Sơn phòng sứ (khoảng năm 1876) và Đốc học Quảng Nam (khoảng năm 1878). Một số dòng trên bảng đã mờ nên chỉ ghi lại những chức vụ đọc rõ. Cái tên “Sơn Phòng” mà người làng quen gọi ông có lẽ bắt nguồn từ chức Sơn phòng sứ này.",
      },
      {
        heading: "Với quê hương Hà Lam",
        text: "Dù làm quan xa, ông vẫn lo cho làng. Theo lời kể địa phương, ông cùng cụ Nguyễn Thuật vận động dân làng đào sâu, mở rộng khe nước Hà Khê, dẫn nước từ sông Ly Ly vào để tưới ruộng, nhờ đó khe nhỏ thành bàu sen dài chín khúc gọi là Hà Trì. Năm Thành Thái thứ hai (1890), hai cụ kêu gọi quyên góp để xây lại cây cầu bắc ngang bàu, và cụ Nguyễn Tạo đóng góp 300 quan tiền cho công trình thủy lợi và cầu. Cây cầu mang tên Hà Kiều, nay là một địa điểm quen thuộc giữa thị trấn Hà Lam.",
      },
      {
        heading: "Lăng mộ",
        text: "Lăng mộ của ông hiện được dòng họ gìn giữ. Tấm bảng ở lăng ghi ông là đệ thập thế tổ của tộc Nguyễn Công, mất ngày 2 tháng 10 năm 1891 (thọ 70 tuổi), và ghi lại các mốc khoa bảng, chức tước và những lần được vua khen tặng. Bảng được dựng lại vào năm 2022.",
      },
    ],
    photo: mediaUrl("/images/nguyen-tao.jpg"),
    photoCredit: "Ảnh: lăng mộ cụ Nguyễn Tạo, theo Báo Đà Nẵng. Chưa có ảnh chân dung.",
    gallery: [
      { src: mediaUrl("/images/nguyen-tao-bia.jpg"), caption: "Lăng mộ và bảng tiểu sử cụ Nguyễn Tạo (ảnh: Báo Đà Nẵng)." },
    ],
    note: "Năm sinh, năm mất lấy theo bảng tiểu sử ở lăng mộ (1821 – 1891). Một số tài liệu khác, như Wikipedia, ghi 1822 – 1892. Các mốc làm quan chỉ ghi những chức vụ đọc rõ trên bảng, các năm là ước chừng theo niên hiệu ghi trên đó.",
    sources: [
      { title: "Bảng tiểu sử tại lăng mộ cụ Nguyễn Tạo (ảnh trên Báo Đà Nẵng)" },
      { title: "Báo Pháp Luật: Sự tích Hà Kiều", url: "https://baophapluat.vn/su-tich-ha-kieu-post133449.html" },
      { title: "Bài “Tháng 3 về Hà Kiều, góc phố nhỏ Hà Lam (Thăng Bình)” (ảnh: Lê Trần)" },
    ],
  },
  {
    slug: "nguyen-van-truong",
    name: "Nguyễn Văn Trương",
    years: "1740 – 1810",
    role: "Đệ nhất Ngũ hổ tướng, Đoan hùng Quận công",
    summary:
      "Từ cậu bé chăn trâu trở thành Đệ nhất Ngũ hổ tướng Gia Định, nổi tiếng là vị tướng nhân hậu được cả hai phe tôn là \"phúc tướng\".",
    bio: [
      {
        heading: "Từ cậu bé chăn trâu đến đại tướng",
        text: "Nguyễn Văn Trương chào đời năm 1740 trong một gia đình nông dân nghèo ở làng An Lý, thuộc huyện Lễ Dương xưa — vùng đất nay là xã Bình Phú, huyện Thăng Bình. Thuở nhỏ ông phải đi chăn trâu thuê, nhưng năng khiếu cầm quân đã sớm lộ rõ qua những trò bày binh bố trận cùng đám trẻ chăn trâu cùng trang lứa. Khi phong trào Tây Sơn dấy binh, ông rời quê vào Gia Định, đầu quân dưới cờ Nguyễn Lữ, được phong Chưởng cơ, trấn giữ vùng Long Xuyên và lập nhiều chiến công.",
      },
      {
        text: "Về sau, chứng kiến cảnh anh em nhà Tây Sơn chia rẽ, ông quyết định rời bỏ Nguyễn Lữ để quy phục Nguyễn Ánh. Năm 1787, khi Nguyễn Ánh từ Xiêm trở về nước, chính ông là người phái phó tướng mang quân thuyền ra tiếp đón. Từ đó ông được phong Khâm sai chưởng cơ, chỉ huy đội Trung quân, và đây là giai đoạn ông bộc lộ hết tài năng quân sự qua hàng trăm trận chiến giúp Nguyễn Ánh khôi phục cơ đồ.",
      },
      {
        heading: "Chiến công và danh hiệu",
        text: "Ông chỉ huy quân tiến đánh dọc miền Trung, từ cửa biển Cổ Lũy (Quảng Ngãi) đến Đại Áp, Đại Chiêm (Quảng Nam), lần lượt chiếm đồn La Qua, hạ đồn Hải Vân, đánh chiếm các cửa biển Tư Hiền, Thuận An trước khi cùng đại quân tiến vào Phú Xuân. Nguyễn Ánh phong ông làm Khâm sai chưởng trung quân, Bình Tây Đại tướng quân Quận công.",
      },
      {
        text: "Cống hiến lớn nhất của ông là vai trò trong trận thủy chiến cửa biển Nhật Lệ đầu năm 1802 — khi quân Nguyễn Ánh đang chao đảo trước thế tấn công của nữ tướng Bùi Thị Xuân tại Trấn Ninh, chính thủy quân do Nguyễn Văn Trương chỉ huy đã đánh tan hạm đội Tây Sơn ngoài cửa biển, kịp thời tiếp ứng, khiến thế trận đảo chiều và góp phần quyết định vào thắng lợi cuối cùng của Nguyễn Ánh trước nhà Tây Sơn.",
      },
      {
        text: "Sau khi lên ngôi, Gia Long giao ông giữ chức quyền Tổng trấn Bắc Thành (1803–1804), rồi Lưu trấn Gia Định (1805–1808). Cùng Nguyễn Văn Nhơn, Lê Văn Duyệt, Nguyễn Huỳnh Đức và Trương Tấn Bửu, ông được xếp vào hàng \"Ngũ hổ tướng\" Gia Định, và theo bài báo nguồn, được xem là người đứng đầu trong năm vị tướng ấy.",
      },
      {
        heading: "Vị tướng nhân hậu",
        text: "Dù trải qua nhiều trận mạc và gần như toàn thắng, Nguyễn Văn Trương được người đương thời — kể cả địch thủ cũ — kính trọng vì tấm lòng nhân hậu. Ông không cho phép quân sĩ truy sát kẻ thù lúc chúng lâm vào thế cùng, dù đang cầm quân cho Tây Sơn hay Nguyễn Ánh, với quan niệm \"nhân lúc nguy của người mà đâm, không phải là kẻ mạnh\". Khi làm quan đầu trấn gặp năm lụt lội, ông tự ý mở kho lương phát chẩn cứu đói dù chưa có lệnh triều đình, suýt bị quở trách.",
      },
      {
        heading: "Qua đời và di sản",
        text: "Ông mất năm 1810 tại Huế, hưởng thọ 71 tuổi. Vua Gia Long đích thân ban quan tài gỗ giáng hương, cấp 1.000 quan tiền lo hậu sự và ngự thuyền rồng đi tiễn đưa. Sau khi mất, ông được truy tôn thờ tại miếu Trung Hưng (1815), Thế Miếu (1817), Võ Miếu (1835), liệt vào hàng công thần vọng các, và được truy phong tước Đoan hùng Quận công dưới triều Minh Mạng. Đại Nam liệt truyện dành gần nửa quyển 8 ghi chép về công trạng của ông. Văn bia ghi công trạng của ông hiện còn lưu tại đình Tiền hiền làng Hà Lam, thị trấn Hà Lam, huyện Thăng Bình.",
      },
    ],
    photo: mediaUrl("/images/nguyen-van-truong.jpg"),
    photoCredit: "Ảnh tư liệu: văn bia cổ ở Hà Lam. Chưa có ảnh chân dung.",
    gallery: [
      { src: mediaUrl("/images/nguyen-van-truong.jpg"), caption: "Văn bia cổ ở Hà Lam. Bia ghi công trạng của ông được lưu ở đình Tiền hiền làng Hà Lam (ảnh tư liệu)." },
    ],
    note: "Phần lớn nội dung dựa theo một bài báo duy nhất; chưa đối chiếu độc lập với các nguồn khác ngoài Đại Nam liệt truyện được trích dẫn trong bài đó.",
    sources: [
      { title: "Lê Thí, \"Nguyễn Văn Trương – Đệ nhất Ngũ hổ tướng\", Báo Quảng Nam, 22/10/2016" },
      { title: "Đại Nam liệt truyện, Quốc sử quán triều Nguyễn (bản dịch Viện Sử học, NXB Giáo Dục)" },
    ],
  },
  {
    slug: "phan-thanh",
    name: "Phan Thanh",
    years: "1908 – 1939",
    role: "Nhà giáo, nhà báo, chiến sĩ cách mạng",
    summary:
      "Trí thức xứ Quảng tiêu biểu của phong trào đấu tranh nghị trường công khai thời Mặt trận Dân chủ Đông Dương (1936–1939).",
    bio: [
      {
        text: "Phan Thanh là một trong những trí thức tiêu biểu tham gia phong trào đấu tranh công khai, hợp pháp trong giai đoạn Mặt trận Dân chủ Đông Dương (1936–1939) — thời kỳ Đảng Cộng sản Đông Dương chủ trương tận dụng khoảng không gian chính trị hiếm hoi mà chính quyền thuộc địa để lại, nhằm tập hợp lực lượng công khai đấu tranh đòi dân sinh, dân chủ.",
      },
      {
        text: "Ban đầu ông bước vào đời bằng con đường nhà giáo, dạy học tại một trường tiểu học ở vùng núi Ngọc Lặc, tỉnh Thanh Hóa, sau khi thi đỗ thành chung. Năm 1927, ông bị buộc thôi việc sau khi viết bài báo công khai phê phán chính sách cai trị của chính quyền thực dân — một hành động cho thấy cá tính thẳng thắn mà sau này người đời vẫn nhắc đến khi nói về ông. Ông chuyển ra Hà Nội, tiếp tục dạy học tại một số trường tư, đồng thời dần dấn thân sâu hơn vào hoạt động chính trị và báo chí.",
      },
      {
        text: "Nửa cuối thập niên 1930, khi phong trào Mặt trận Dân chủ Đông Dương dâng cao, Phan Thanh được vận động ra tranh cử và lần lượt được bầu vào Hội đồng thành phố Hà Nội, vào Viện Dân biểu Trung Kỳ, và vào Đại hội đồng Kinh tế – Tài chính Đông Dương — những định chế tư vấn do chính quyền thuộc địa lập ra nhưng trở thành diễn đàn để ông công khai chất vấn, tố cáo bất công xã hội ngay trước chính quyền.",
      },
      {
        text: "Trên các diễn đàn ấy, ông nổi tiếng là người phát biểu sắc sảo, không ngần ngại tranh luận, truy vấn đến cùng những chính sách bất lợi cho người dân nghèo, được xem là một trong những gương mặt tiêu biểu nhất đại diện cho tầng lớp trí thức xứ Quảng dấn thân vào chính trường công khai giai đoạn 1936–1939.",
      },
      {
        text: "Phan Thanh qua đời ngày 1 tháng 5 năm 1939 tại Hà Nội. Theo tư liệu dẫn lại tại một cuộc hội thảo kỷ niệm 70 năm ngày mất của ông tổ chức tại Đà Nẵng năm 2009, đám tang của ông từng được lãnh tụ Nguyễn Ái Quốc nhắc đến trong một báo cáo gửi Quốc tế Cộng sản cùng năm 1939. Cũng tại hội thảo này, nhà cách mạng Phạm Văn Đồng được dẫn lại nhận xét rằng ông đã lĩnh hội và vận dụng đường lối của Đảng một cách nhuần nhuyễn trong hoạt động nghị trường.",
      },
    ],
    photo: mediaUrl("/images/phan-thanh.jpg"),
    photoCredit: "Ảnh: Nguyễn Bá Khoản, phạm vi công cộng, theo Wikipedia tiếng Việt.",
    note: "Tư liệu công khai, đã kiểm chứng về Phan Thanh còn khá ít; một số chi tiết như quê quán cụ thể chưa được xác minh độc lập trong lần biên soạn này.",
    sources: [
      { title: "Báo Pháp Luật, \"Bàn về tính hay cãi của Phan Thanh\"" },
      { title: "Báo Pháp Luật, \"Phan Thanh đã lĩnh hội một cách nhuần nhuyễn đường lối của Đảng\"" },
    ],
  },
  {
    slug: "vo-thi-xuyen",
    name: "Võ Thị Xuyến",
    years: "1924 – 1946",
    role: "Anh hùng Lực lượng vũ trang nhân dân",
    summary:
      "Nữ chiến sĩ cách mạng quê Thăng Bình, được truy tặng danh hiệu Anh hùng Lực lượng vũ trang nhân dân.",
    bio: [
      {
        text: "Người con gái Thăng Bình tham gia hoạt động cách mạng từ khi còn rất trẻ trong giai đoạn tiền khởi nghĩa và kháng chiến chống Pháp, hy sinh khi tuổi đời còn đôi mươi. Theo tư liệu ảnh lưu truyền, bà được truy tặng danh hiệu Anh hùng Lực lượng vũ trang nhân dân.",
      },
    ],
    photo: mediaUrl("/images/vo-thi-xuyen.png"),
    photoCredit: "Ảnh tư liệu.",
    note: "Tư liệu công khai, có thể kiểm chứng độc lập về nhân vật này hiện còn rất hạn chế. Trang này dựa trên thông tin từ một bức ảnh lưu truyền có ghi danh hiệu Anh hùng LLVTND; chưa tìm được nguồn thứ hai xác nhận chi tiết tiểu sử. Nếu bạn có tư liệu chính thức (hồ sơ khen thưởng, địa chí xã…), rất mong được bổ sung.",
    sources: [{ title: "Tổng hợp từ tư liệu lưu truyền, thông tin còn hạn chế và chưa được xác minh độc lập" }],
  },
  {
    slug: "nguyen-ngoc",
    name: "Nguyên Ngọc",
    years: "1932 – 2021",
    role: "Nhà văn, nhà báo, dịch giả, nhà nghiên cứu văn hóa – giáo dục",
    summary:
      "Tác giả \"Đất nước đứng lên\", \"Rừng xà nu\"; nguyên Tổng biên tập báo Văn Nghệ thời kỳ Đổi mới; người có nhiều đóng góp cho văn hóa, giáo dục Việt Nam.",
    bio: [
      {
        heading: "Thời trẻ và con đường kháng chiến",
        text: "Nguyên Ngọc tên khai sinh là Nguyễn Văn Báu, sinh năm 1932 tại huyện Thăng Bình, tỉnh Quảng Nam (một số tư liệu ghi cụ thể quê ông ở xã Bình Triều). Ông tham gia cách mạng từ khi còn trẻ và gắn bó với chiến trường Tây Nguyên ngay từ thời kháng chiến chống Pháp — vùng đất về sau trở thành nguồn cảm hứng xuyên suốt sự nghiệp viết lách của ông. Trong giai đoạn này ông bắt đầu dùng bút danh Nguyễn Trung Thành bên cạnh bút danh Nguyên Ngọc quen thuộc hơn với bạn đọc.",
      },
      {
        text: "Sau Hiệp định Genève năm 1954, ông tập kết ra Bắc. Dựa trên những năm tháng sống và chiến đấu cùng người Ba Na ở Tây Nguyên, ông viết tiểu thuyết đầu tay và cũng là tác phẩm làm nên tên tuổi: \"Đất nước đứng lên\", kể về cuộc kháng chiến chống Pháp của đồng bào Ba Na dưới sự dẫn dắt của già làng Núp. Khi chiến tranh chống Mỹ nổ ra, ông trở lại miền Nam, tiếp tục làm chính trị viên và người cầm bút giữa chiến trường Tây Nguyên.",
      },
      {
        heading: "Sự nghiệp văn chương",
        text: "Năm 1965, ông viết truyện ngắn \"Rừng xà nu\", lấy bối cảnh làng Xô Man. Hình tượng rừng cây xà nu bạt ngàn, bị bom đạn tàn phá nhưng vẫn vươn lên bất tận, trở thành một biểu tượng quen thuộc trong văn học Việt Nam hiện đại. Cùng với \"Đất nước đứng lên\", đây là hai tác phẩm tiêu biểu nhất của ông, đến nay vẫn được đưa vào giảng dạy trong chương trình phổ thông.",
      },
      {
        heading: "Người của thời kỳ Đổi mới",
        text: "Bước sang giai đoạn Đổi mới cuối thập niên 1980, với cương vị Tổng biên tập báo Văn Nghệ, Nguyên Ngọc trở thành một trong những gương mặt có ảnh hưởng nhất của giới văn nghệ thời kỳ cởi mở tư duy. Ông là người đã đăng tải các truyện ngắn gây tiếng vang của nhà văn Nguyễn Huy Thiệp, trong đó có \"Tướng về hưu\". Về sau, ông viết một bài tưởng niệm khi Nguyễn Huy Thiệp qua đời, kể lại những kỷ niệm thời làm việc cùng nhau ở tòa soạn.",
      },
      {
        heading: "Nhà giáo dục và hoạt động văn hóa",
        text: "Những năm sau này, Nguyên Ngọc dành nhiều tâm huyết trở lại với giáo dục và văn hóa. Ông từng giữ vai trò Chủ tịch Hội đồng quản trị Trường Đại học Phan Châu Trinh tại Hội An, đồng thời là một trong những người đồng sáng lập Quỹ Văn hóa Phan Châu Trinh (2007) — tổ chức thúc đẩy dịch thuật các tác phẩm tư tưởng, giáo dục, văn hóa có giá trị ra tiếng Việt. Ông cũng thường xuyên viết bài về cải cách giáo dục và văn hóa Tây Nguyên. Ông mất ngày 20/3/2021.",
      },
    ],
    photo: mediaUrl("/images/nguyen-ngoc.png"),
    photoCredit: "Ảnh tư liệu báo chí.",
    note: "Chi tiết xã cụ thể trong Thăng Bình (Bình Triều) xuất hiện ở một số nguồn nhưng chưa được kiểm chứng độc lập hoàn toàn.",
    sources: [
      { title: "Wikipedia (tiếng Anh), mục \"Nguyen Ngoc\"" },
      { title: "Tuổi Trẻ, \"Nhà văn Nguyên Ngọc 80 tuổi vẫn bước trên đường xa\"" },
      { title: "Đại biểu Nhân dân, \"Mải miết trên đường\"" },
      { title: "VietTimes, \"Nhà văn Nguyên Ngọc: Nguyễn Huy Thiệp là một hiện tượng lạ\"" },
    ],
  },
  {
    slug: "phan-van-minh",
    name: "Phan Văn Minh",
    years: "Sinh 1954",
    role: "Nhạc sĩ",
    summary:
      "Tác giả ca khúc thiếu nhi \"Cả nhà thương nhau\", một trong những bài hát thiếu nhi được yêu thích nhất tại Việt Nam.",
    bio: [
      {
        text: "Giữa vô vàn ca khúc thiếu nhi quen thuộc với nhiều thế hệ người Việt, \"Cả nhà thương nhau\" là một trong những bài hát gắn liền với tuổi thơ, nhưng ít người biết tác giả của nó là một \"nhạc sĩ tay ngang\" — không qua trường lớp âm nhạc chính quy.",
      },
      {
        text: "Phan Văn Minh quê ở huyện Thăng Bình, tỉnh Quảng Nam. Ông theo học ngành Hóa tại Đại học Khoa học Sài Gòn, một con đường học vấn khác hẳn nghiệp sáng tác sau này. Theo lời ông kể lại trên báo chí, tình yêu âm nhạc được nuôi dưỡng từ nhỏ qua những câu hát ru, hò khoan đối đáp mà ông được nghe mẹ hát — chất liệu dân gian xứ Quảng này về sau thấm đượm trong nhiều sáng tác của ông, đặc biệt là các ca khúc mang âm hưởng đồng dao dành cho thiếu nhi.",
      },
      {
        text: "Năm 1988, sau nhiều năm công tác ở một vùng miền núi xa xôi, ông viết \"Cả nhà thương nhau\" để tặng vợ con. Giai điệu trong trẻo cùng lời ca mộc mạc đã giúp bài hát nhanh chóng lan tỏa và trở thành một trong những ca khúc thiếu nhi được yêu thích và hát nhiều nhất tại Việt Nam qua nhiều thế hệ.",
      },
      {
        text: "Từ dấu mốc đó, ông tiếp tục sáng tác đều đặn, mở rộng đề tài sang hình ảnh quê hương xứ Quảng, dòng sông Hoài, phố cổ Hội An và thành phố Đà Nẵng. Tính đến nay, sự nghiệp âm nhạc của ông đã có hơn 400 ca khúc.",
      },
    ],
    photo: mediaUrl("/images/phan-van-minh.png"),
    photoCredit: "Ảnh tư liệu báo chí.",
    note: "Chưa tìm được nguồn độc lập xác nhận việc ông được trao Giải thưởng Nhà nước về Văn học Nghệ thuật năm 2022; chi tiết này cần kiểm chứng thêm trước khi khẳng định chắc chắn.",
    sources: [{ title: "Dân Việt, \"Nhạc sĩ 'Cả nhà thương nhau' mê đồng dao\" (24/04/2013)" }],
  },
];

export function getPerson(slug: string) {
  return people.find((p) => p.slug === slug);
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => Array.from(w)[0])
    .slice(0, 3)
    .join("")
    .toUpperCase();
}
