/**
 * Curated Vietnamese & gym nutrition catalog (values per 100g).
 * Includes common serving sizes for quick daily logging.
 */
export const FOODS = [
  { id: 'chicken-breast-cooked', name: 'Ức gà luộc / áp chảo (không da)', category: 'Đạm', servingLabel: '1 miếng vừa (150g)', servingGrams: 150, kcal: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: 'chicken-thigh-skinless', name: 'Đùi gà bỏ da nấu chín', category: 'Đạm', servingLabel: '1 phần (150g)', servingGrams: 150, kcal: 179, protein: 24.8, carbs: 0, fat: 8.2 },
  { id: 'lean-beef', name: 'Thịt bò thăn nạc áp chảo', category: 'Đạm', servingLabel: '1 phần (150g)', servingGrams: 150, kcal: 198, protein: 28, carbs: 0, fat: 8.8 },
  { id: 'pork-tenderloin', name: 'Thịt thăn heo nạc luộc', category: 'Đạm', servingLabel: '1 phần (150g)', servingGrams: 150, kcal: 143, protein: 26, carbs: 0, fat: 3.5 },
  { id: 'salmon-cooked', name: 'Cá hồi áp chảo', category: 'Đạm', servingLabel: '1 lát (140g)', servingGrams: 140, kcal: 208, protein: 20.4, carbs: 0, fat: 13.4 },
  { id: 'tilapia-cooked', name: 'Cá rô phi / cá basa nạc', category: 'Đạm', servingLabel: '1 phi lê (150g)', servingGrams: 150, kcal: 128, protein: 26, carbs: 0, fat: 2.7 },
  { id: 'shrimp-boiled', name: 'Tôm sú luộc bóc vỏ', category: 'Đạm', servingLabel: '100g', servingGrams: 100, kcal: 99, protein: 24, carbs: 0.2, fat: 0.3 },
  { id: 'whole-egg', name: 'Trứng gà nguyên quả luộc', category: 'Đạm', servingLabel: '2 quả (100g)', servingGrams: 100, kcal: 155, protein: 12.6, carbs: 1.1, fat: 10.6 },
  { id: 'egg-white', name: 'Lòng trắng trứng gà', category: 'Đạm', servingLabel: '3 lòng trắng (100g)', servingGrams: 100, kcal: 52, protein: 10.9, carbs: 0.7, fat: 0.2 },
  { id: 'whey-isolate', name: 'Whey Protein Isolate (bột)', category: 'Đạm', servingLabel: '1 muỗng (30g)', servingGrams: 30, kcal: 375, protein: 86, carbs: 3, fat: 1.5 },
  { id: 'tofu-firm', name: 'Đậu phụ trắng / đậu hũ non', category: 'Đạm', servingLabel: '1 bìa (150g)', servingGrams: 150, kcal: 82, protein: 8.5, carbs: 1.9, fat: 4.8 },
  { id: 'greek-yogurt', name: 'Sữa chua Hy Lạp không đường', category: 'Đạm', servingLabel: '1 hũ (150g)', servingGrams: 150, kcal: 59, protein: 10.2, carbs: 3.6, fat: 0.4 },
  { id: 'white-rice-cooked', name: 'Cơm gạo trắng nấu chín', category: 'Tinh bột', servingLabel: '1 chén vừa (150g)', servingGrams: 150, kcal: 130, protein: 2.7, carbs: 28.2, fat: 0.3 },
  { id: 'brown-rice-cooked', name: 'Cơm gạo lứt nấu chín', category: 'Tinh bột', servingLabel: '1 chén vừa (150g)', servingGrams: 150, kcal: 112, protein: 2.6, carbs: 23.5, fat: 0.9 },
  { id: 'sweet-potato-boiled', name: 'Khoai lang luộc / hấp', category: 'Tinh bột', servingLabel: '1 củ vừa (180g)', servingGrams: 180, kcal: 86, protein: 1.6, carbs: 20.1, fat: 0.1 },
  { id: 'rolled-oats', name: 'Yến mạch cán dẹt (khô)', category: 'Tinh bột', servingLabel: '1 phần (50g)', servingGrams: 50, kcal: 389, protein: 16.9, carbs: 66.3, fat: 6.9 },
  { id: 'whole-wheat-bread', name: 'Bánh mì nguyên cám', category: 'Tinh bột', servingLabel: '2 lát (70g)', servingGrams: 70, kcal: 247, protein: 13, carbs: 41.3, fat: 3.4 },
  { id: 'rice-noodles-cooked', name: 'Bún / bánh phở tươi luộc', category: 'Tinh bột', servingLabel: '1 tô (200g)', servingGrams: 200, kcal: 109, protein: 1.8, carbs: 24.9, fat: 0.2 },
  { id: 'banana', name: 'Chuối tiêu / chuối già chín', category: 'Trái cây', servingLabel: '1 quả (110g)', servingGrams: 110, kcal: 89, protein: 1.1, carbs: 22.8, fat: 0.3 },
  { id: 'apple', name: 'Táo tươi', category: 'Trái cây', servingLabel: '1 quả (160g)', servingGrams: 160, kcal: 52, protein: 0.3, carbs: 13.8, fat: 0.2 },
  { id: 'broccoli-cooked', name: 'Bông cải xanh hấp', category: 'Rau củ', servingLabel: '1 đĩa (150g)', servingGrams: 150, kcal: 35, protein: 2.4, carbs: 7.2, fat: 0.4 },
  { id: 'bok-choy-cooked', name: 'Cải thìa / rau muống luộc', category: 'Rau củ', servingLabel: '1 đĩa (150g)', servingGrams: 150, kcal: 20, protein: 1.8, carbs: 3.1, fat: 0.2 },
  { id: 'avocado', name: 'Quả bơ sáp', category: 'Chất béo tốt', servingLabel: '1/2 quả (80g)', servingGrams: 80, kcal: 160, protein: 2, carbs: 8.5, fat: 14.7 },
  { id: 'olive-oil', name: 'Dầu ô liu nguyên chất', category: 'Chất béo tốt', servingLabel: '1 muỗng canh (10g)', servingGrams: 10, kcal: 884, protein: 0, carbs: 0, fat: 100 },
  { id: 'almonds', name: 'Hạnh nhân / hạt điều rang', category: 'Chất béo tốt', servingLabel: '1 nắm nhỏ (25g)', servingGrams: 25, kcal: 579, protein: 21.2, carbs: 21.6, fat: 49.9 },
  { id: 'peanut-butter', name: 'Bơ đậu phộng nguyên chất', category: 'Chất béo tốt', servingLabel: '1 muỗng canh (16g)', servingGrams: 16, kcal: 588, protein: 25, carbs: 20, fat: 50 },
  { id: 'skim-milk', name: 'Sữa tươi không đường tách béo', category: 'Đồ uống', servingLabel: '1 hộp (220g)', servingGrams: 220, kcal: 35, protein: 3.4, carbs: 5, fat: 0.2 },
  { id: 'soy-milk-unsweetened', name: 'Sữa đậu nành không đường', category: 'Đồ uống', servingLabel: '1 ly (250g)', servingGrams: 250, kcal: 33, protein: 3.3, carbs: 1.8, fat: 1.8 },
  { id: 'pho-bo-tai', name: 'Phở bò tái (ước tính cả tô)', category: 'Món Việt', servingLabel: '1 tô tiêu chuẩn (550g)', servingGrams: 550, kcal: 88, protein: 5.5, carbs: 11.2, fat: 2.3 },
  { id: 'com-tam-suon', name: 'Cơm tấm sườn nướng (1 dĩa)', category: 'Món Việt', servingLabel: '1 dĩa tiêu chuẩn (420g)', servingGrams: 420, kcal: 162, protein: 7.4, carbs: 21.5, fat: 5.1 }
];
