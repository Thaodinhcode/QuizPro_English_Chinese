// Sao chép dòng mẫu vào giữa hai dấu ngoặc vuông, bỏ // ở đầu dòng mới.
// Mỗi từ một mã riêng, giữ mã này để liên kết với lịch sử. Tra mã bài bên dưới.
// Mỗi dòng kết thúc bằng dấu phẩy. Dùng dấu nháy kép như mẫu.
const THEM_ANH = [
  // {ma:"anh001", bai:"t149", nghia:"Bàn học nhỏ", tu:"small desk", ipa:"smɔːl desk", loai:"n", viDu:"This is a small desk.", dich:"Đây là một chiếc bàn học nhỏ."},
]

// MÃ BÀI
// t332  Topic: Unity API part 7
// t331  Topic: Unity API part 6
// t330  Topic: Unity API part 5
// t329  Topic: Unity API part 4
// t328  Topic: Unity API part 3
// t327  Topic: Unity API part 2
// t326  Topic: Unity API part 1
// t325  Topic: Từ vựng lập trình game (World & Environment)
// t324  Topic: Từ vựng lập trình game (Combat & Weapons)
// t323  Topic: Từ vựng lập trình game (Camera)
// t322  Topic: Từ vựng lập trình game (Animation)
// t321  Topic: Từ vựng lập trình game (Audio)
// t320  Topic: Từ vựng lập trình game (UI - User Interface)
// t319  Topic: Từ vựng lập trình game (Game Systems)
// t318  Topic: Từ vựng lập trình game (Physics & Movement)
// t317  Topic: Từ vựng lập trình game (Enemies & AI)
// t316  Topic: Từ vựng lập trình game (Player & Stats)
// t315  Topic: Các tên biến dễ nhớ part 5
// t314  Topic: Các tên biến dễ nhớ part 4
// t313  Topic: Các tên biến dễ nhớ part 3
// t312  Topic: Các tên biến dễ nhớ part 2
// t311  Topic: Các tên biến dễ nhớ part 1
// t310  Topic: Pronouns and Conjunctions
// t309  Topic: Parts of Speech (Word Types)
// t308  Topic: Quantifiers (Many, Much, Few, Little...)
// t307  Topic: Months and Days of the Week
// t149  Topic 1: School part 1
// t148  Topic 1: School part 2
// t147  Topic 1: School part 3
// t146  Topic 1: School part 4
// t145  Topic 1: School part 5
// t144  Topic 2: Leisure activities part 1
// t143  Topic 2: Leisure activities part 2
// t142  Topic 2: Leisure activities part 3
// t141  Topic 2: Leisure activities part 4
// t140  Topic 2: Leisure activities part 5
// t139  Topic 3: Work part 1
// t138  Topic 3: Work part 2
// t137  Topic 3: Work part 3
// t136  Topic 3: Work part 4
// t135  Topic 3: Work part 5
// t134  Topic 4: Sport and Game part 1
// t133  Topic 4: Sport and Game part 2
// t132  Topic 4: Sport and Game part 3
// t131  Topic 4: Sport and Game part 4
// t130  Topic 4: Sport and Game part 5
// t129  Topic 5: Education part 1
// t128  Topic 5: Education part 2
// t127  Topic 5: Education part 3
// t126  Topic 5: Education part 4
// t125  Topic 5: Education part 5
// t124  Topic 6: Food and Drink part 1
// t123  Topic 6: Food and Drink part 2
// t122  Topic 6: Food and Drink part 3
// t121  Topic 6: Food and Drink part 4
// t120  Topic 6: Food and Drink part 5
// t119  Topic 7: Family part 1
// t118  Topic 7: Family part 2
// t117  Topic 7: Family part 3
// t116  Topic 7: Family part 4
// t115  Topic 7: Family part 5
// t114  Topic 8: Tourism part 1
// t113  Topic 8: Tourism part 2
// t112  Topic 8: Tourism part 3
// t111  Topic 8: Tourism part 4
// t110  Topic 8: Tourism part 5
// t109  Topic 9: Lifestyle part 1
// t108  Topic 9: Lifestyle part 2
// t107  Topic 9: Lifestyle part 3
// t106  Topic 9: Lifestyle part 4
// t105  Topic 9: Lifestyle part 5
// t104  Topic 10: Transportation part 1
// t103  Topic 10: Transportation part 2
// t102  Topic 10: Transportation part 3
// t101  Topic 10: Transportation part 4
// t100  Topic 10: Transportation part 5
// t99  Topic 11: Gender equality part 1
// t98  Topic 11: Gender equality part 2
// t97  Topic 11: Gender equality part 3
// t96  Topic 11: Gender equality part 4
// t95  Topic 11: Gender equality part 5
// t94  Topic 12: Culture part 1
// t93  Topic 12: Culture part 2
// t92  Topic 12: Culture part 3
// t91  Topic 12: Culture part 4
// t90  Topic 12: Culture part 5
// t89  Topic 13: Volunteering part 1
// t88  Topic 13: Volunteering part 2
// t87  Topic 13: Volunteering part 3
// t86  Topic 13: Volunteering part 4
// t85  Topic 13: Volunteering part 5
// t84  Topic 14: Nature and Environment part 1
// t83  Topic 14: Nature and Environment part 2
// t82  Topic 14: Nature and Environment part 3
// t81  Topic 14: Nature and Environment part 4
// t80  Topic 14: Nature and Environment part 5
// t79  Topic 15: The media part 1
// t78  Topic 15: The media part 2
// t77  Topic 15: The media part 3
// t76  Topic 15: The media part 4
// t75  Topic 15: The media part 5
// t74  Topic 16: Science and Technology part 2
// t73  Topic 16: Science and Technology part 3
// t72  Topic 16: Science and Technology part 4
// t71  Topic 16: Science and Technology part 5
// t70  Topic 17: Physical Appearrance part 1
// t69  Topic 17: Physical Appearrance part 2
// t68  Topic 17: Physical Appearrance part 3
// t67  Topic 17: Physical Appearrance part 4
// t66  Topic 17: Physical Appearrance part 5
// t65  Topic 18: Urbanisation part 1
// t64  Topic 18: Urbanisation part 2
// t63  Topic 18: Urbanisation part 3
// t62  Topic 18: Urbanisation part 4
// t61  Topic 18: Urbanisation part 5
// t60  Topic 19: The green movement part 1
// t59  Topic 19: The green movement part 2
// t58  Topic 19: The green movement part 3
// t57  Topic 19: The green movement part 4
// t56  Topic 19: The green movement part 5
// t55  Topic 20: Film part 1
// t54  Topic 20: Film part 2
// t53  Topic 20: Film part 3
// t52  Topic 20: Film part 4
// t51  Topic 20: Film part 5
// t50  Topic 21: Country and City Life part 1
// t49  Topic 21: Country and City Life part 2
// t48  Topic 21: Country and City Life part 3
// t47  Topic 21: Country and City Life part 4
// t46  Topic 21: Country and City Life part 5
// t45  Topic 22: Relationship part 1
// t44  Topic 22: Relationship part 2
// t43  Topic 22: Relationship part 3
// t42  Topic 22: Relationship part 4
// t41  Topic 22: Relationship part 5
// t40  Topic 23: Places and Wonders part 1
// t39  Topic 23: Places and Wonders part 2
// t38  Topic 23: Places and Wonders part 3
// t37  Topic 23: Places and Wonders part 4
// t36  Topic 23: Places and Wonders part 5
// t35  Topic 24: Health part 1
// t34  Topic 24: Health part 2
// t33  Topic 24: Health part 3
// t32  Topic 24: Health part 4
// t31  Topic 24: Health part 5
// t30  Topic 25: Community service part 1
// t29  Topic 25: Community service part 2
// t28  Topic 25: Community service part 3
// t27  Topic 25: Community service part 4
// t26  Topic 25: Community service part 5
// t25  Topic 26: Music and Art part 1
// t24  Topic 26: Music and Art part 2
// t23  Topic 26: Music and Art part 3
// t22  Topic 26: Music and Art part 4
// t21  Topic 26: Music and Art part 5
// t20  Topic 27: Space and Other Planets part 1
// t19  Topic 27: Space and Other Planets part 2
// t18  Topic 27: Space and Other Planets part 3
// t17  Topic 27: Space and Other Planets part 4
// t16  Topic 27: Space and Other Planets part 5
// t15  Topic 28: Crime and Punishment part 1
// t14  Topic 28: Crime and Punishment part 2
// t13  Topic 28: Crime and Punishment part 3
// t12  Topic 28: Crime and Punishment part 4
// t11  Topic 28: Crime and Punishment part 5
// t10  Topic 29: Holidays and Festivals part 1
// t9  Topic 29: Holidays and Festivals part 2
// t8  Topic 29: Holidays and Festivals part 3
// t7  Topic 29: Holidays and Festivals part 4
// t6  Topic 29: Holidays and Festivals part 5
// t5  Topic 30: Customs and Traditions part 1
// t4  Topic 30: Customs and Traditions part 2
// t3  Topic 30: Customs and Traditions part 3
// t2  Topic 30: Customs and Traditions part 4
// t1  Topic 30: Customs and Traditions part 5
