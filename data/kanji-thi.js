// Kanji hay thi: 100 từ chữ Hán đã bị hỏi cách đọc (問題1) hoặc cách viết (問題2) trong 8 đề N5 lấy từ ngoài:
//  3 đề 7/2024, 7/2025, 12/2025, đề web số 2, 6, 7/9, 8 (đề 7 và 9 gần trùng nhau nên tính một)
//  và đề chụp ảnh trang 12–25 (sách luyện thi, 24 từ mới thêm từ đề này).
//  - star: true (42 từ, nên học trước): bị hỏi ở ít nhất 2 đề, hoặc ở 1 trong 3 đề 2024-2025.
//  - Từ đưa về thể từ điển, bỏ từ katakana; 話 và 話す tính một. Đếm trên bản chép tay, có thể lệch nhẹ.
// Mỗi dòng: [từ, cách đọc, nghĩa, true nếu nên học trước].

const group = (name, rows) => rows.map(([word, kana, vi, star = false]) => ({ word, kana, vi, group: name, star }));

export const KANJI_THI = [
  ...group('Thời gian', [
    ['火曜日', 'かようび', 'thứ Ba', true], ['木曜日', 'もくようび', 'thứ Năm', true], ['半分', 'はんぶん', 'một nửa', true],
    ['午後', 'ごご', 'buổi chiều', true], ['四月', 'しがつ', 'tháng Tư', true], ['九月', 'くがつ', 'tháng Chín', true],
    ['先週', 'せんしゅう', 'tuần trước'], ['来月', 'らいげつ', 'tháng sau'], ['四日', 'よっか', 'ngày mùng 4'], ['五分', 'ごふん', '5 phút'],
    ['土曜日', 'どようび', 'thứ Bảy'], ['先月', 'せんげつ', 'tháng trước'], ['毎週', 'まいしゅう', 'mỗi tuần'], ['毎日', 'まいにち', 'mỗi ngày'],
    ['午前', 'ごぜん', 'buổi sáng (AM)'], ['何時', 'なんじ', 'mấy giờ'],
  ]),
  ...group('Số đếm', [
    ['百人', 'ひゃくにん', '100 người', true], ['六千円', 'ろくせんえん', '6.000 yên', true],
    ['三つ', 'みっつ', '3 cái'], ['六本', 'ろっぽん', '6 cái (vật dài)'], ['八百円', 'はっぴゃくえん', '800 yên'],
    ['五百', 'ごひゃく', '500'], ['四つ', 'よっつ', '4 cái'],
  ]),
  ...group('Người', [
    ['お父さん', 'おとうさん', 'bố (người khác)', true], ['学生', 'がくせい', 'học sinh, sinh viên', true], ['目', 'め', 'mắt', true],
    ['男', 'おとこ', 'đàn ông', true], ['名前', 'なまえ', 'tên'], ['手', 'て', 'tay'],
    ['母', 'はは', 'mẹ (của mình)'], ['父', 'ちち', 'bố (của mình)'], ['友だち', 'ともだち', 'bạn bè'], ['耳', 'みみ', 'tai'],
  ]),
  ...group('Vị trí, phương hướng', [
    ['北', 'きた', 'phía bắc', true], ['北口', 'きたぐち', 'cửa phía bắc', true], ['外', 'そと', 'bên ngoài', true], ['前', 'まえ', 'trước', true],
    ['上', 'うえ', 'trên'], ['中', 'なか', 'bên trong'], ['間', 'あいだ', 'giữa, khoảng'], ['後', 'あと', 'sau đó'],
    ['右', 'みぎ', 'bên phải'], ['出口', 'でぐち', 'lối ra'],
  ]),
  ...group('Nơi chốn', [
    ['店', 'みせ', 'cửa hàng', true], ['学校', 'がっこう', 'trường học', true], ['外国', 'がいこく', 'nước ngoài', true],
    ['国', 'くに', 'đất nước', true], ['会社', 'かいしゃ', 'công ty'], ['銀行', 'ぎんこう', 'ngân hàng'],
    ['駅', 'えき', 'nhà ga'],
  ]),
  ...group('Thiên nhiên, đồ vật', [
    ['天気', 'てんき', 'thời tiết', true], ['空', 'そら', 'bầu trời', true], ['花', 'はな', 'hoa', true], ['新聞', 'しんぶん', 'báo', true],
    ['電話', 'でんわ', 'điện thoại', true], ['英語', 'えいご', 'tiếng Anh', true], ['魚', 'さかな', 'cá', true],
    ['山', 'やま', 'núi'], ['川', 'かわ', 'sông'], ['海', 'うみ', 'biển'], ['雨', 'あめ', 'mưa'],
    ['動物', 'どうぶつ', 'động vật'], ['車', 'くるま', 'ô tô'], ['電車', 'でんしゃ', 'tàu điện'], ['電気', 'でんき', 'điện, đèn'],
    ['本', 'ほん', 'sách'], ['水', 'みず', 'nước'],
  ]),
  ...group('Động từ', [
    ['来る', 'くる', 'đến', true], ['立つ', 'たつ', 'đứng', true], ['話す', 'はなす', 'nói chuyện', true], ['読む', 'よむ', 'đọc', true],
    ['飲む', 'のむ', 'uống', true], ['言う', 'いう', 'nói', true], ['書く', 'かく', 'viết', true], ['下りる', 'おりる', 'đi xuống', true],
    ['生まれる', 'うまれる', 'được sinh ra', true], ['休む', 'やすむ', 'nghỉ', true],
    ['会う', 'あう', 'gặp'], ['走る', 'はしる', 'chạy'], ['見る', 'みる', 'xem, nhìn'], ['出る', 'でる', 'ra, rời đi'],
    ['作る', 'つくる', 'làm, may'], ['始まる', 'はじまる', 'bắt đầu'], ['聞く', 'きく', 'nghe, hỏi'], ['止める', 'とめる', 'dừng, đỗ (xe)'],
    ['食べる', 'たべる', 'ăn'], ['買う', 'かう', 'mua'],
  ]),
  ...group('Tính từ và từ khác', [
    ['高い', 'たかい', 'cao, đắt', true], ['安い', 'やすい', 'rẻ', true], ['多い', 'おおい', 'nhiều', true], ['新しい', 'あたらしい', 'mới', true],
    ['古い', 'ふるい', 'cũ', true],
    ['同じ', 'おなじ', 'giống nhau'], ['暗い', 'くらい', 'tối'], ['暑い', 'あつい', 'nóng (trời)'], ['小さい', 'ちいさい', 'nhỏ'],
    ['少ない', 'すくない', 'ít'], ['元気', 'げんき', 'khỏe mạnh'], ['結婚', 'けっこん', 'kết hôn'],
    ['白い', 'しろい', 'trắng'],
  ]),
];

export const KANJI_THI_GROUPS = [...new Set(KANJI_THI.map(w => w.group))];
