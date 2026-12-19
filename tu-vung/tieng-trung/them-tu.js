// Sao chép dòng mẫu vào giữa hai dấu ngoặc vuông, bỏ // ở đầu dòng mới.
// Mỗi từ một mã riêng, giữ mã này để liên kết với lịch sử. Tra mã bài bên dưới.
// Mỗi dòng kết thúc bằng dấu phẩy. Dùng dấu nháy kép như mẫu.
const THEM_TRUNG = [
  // {ma:"trung001", bai:"t246", nghia:"Tôi yêu bạn", han:"我爱你", hanViet:"ngã ái nhĩ", pinyin:"wǒ ài nǐ", loai:"句", viDu:"我爱你。", dich:"Tôi yêu bạn."},
]

// MÃ BÀI
// t250  20 bộ thủ tiếng Trung thông dụng nhất part 4
// t249  20 bộ thủ tiếng Trung thông dụng nhất part 3
// t248  20 bộ thủ tiếng Trung thông dụng nhất part 2
// t247  20 bộ thủ tiếng Trung thông dụng nhất part 1
// t246  Topic 1: Tiếng Trung HSK1 part 1
// t245  Topic 1: Tiếng Trung HSK1 part 2
// t244  Topic 1: Tiếng Trung HSK1 part 3
// t243  Topic 1: Tiếng Trung HSK1 part 4
// t242  Topic 1: Tiếng Trung HSK1 part 5
// t241  Topic 1: Tiếng Trung HSK1 part 6
// t240  Topic 1: Tiếng Trung HSK1 part 7
// t239  Topic 1: Tiếng Trung HSK1 part 8
// t238  Topic 1: Tiếng Trung HSK1 part 9
// t237  Topic 1: Tiếng Trung HSK1 part 10
// t236  Topic 1: Tiếng Trung HSK1 part 11
// t235  Topic 1: Tiếng Trung HSK1 part 12
// t234  Topic 1: Tiếng Trung HSK1 part 13
// t233  Topic 1: Tiếng Trung HSK1 part 14
// t232  Topic 1: Tiếng Trung HSK1 part 15
// t231  Topic 1: Tiếng Trung HSK1 part 16
// t230  Topic 1: Tiếng Trung HSK1 part 17
// t229  Topic 1: Tiếng Trung HSK1 part 18
// t228  Topic 1: Tiếng Trung HSK1 part 19
// t227  Topic 1: Tiếng Trung HSK1 part 20
// t226  Topic 1: Tiếng Trung HSK1 part 21
// t225  Topic 1: Tiếng Trung HSK1 part 22
// t224  Topic 1: Tiếng Trung HSK1 part 23
// t223  Topic 1: Tiếng Trung HSK1 part 24
// t222  Topic 1: Tiếng Trung HSK1 part 25
// t221  Topic 2: Tiếng Trung HSK2 part 1
// t220  Topic 2: Tiếng Trung HSK2 part 2
// t219  Topic 2: Tiếng Trung HSK2 part 3
// t218  Topic 2: Tiếng Trung HSK2 part 4
// t217  Topic 2: Tiếng Trung HSK2 part 5
// t216  Topic 2: Tiếng Trung HSK2 part 6
// t215  Topic 2: Tiếng Trung HSK2 part 7
// t214  Topic 2: Tiếng Trung HSK2 part 8
// t213  Topic 2: Tiếng Trung HSK2 part 9
// t212  Topic 2: Tiếng Trung HSK2 part 10
// t211  Topic 2: Tiếng Trung HSK2 part 11
// t210  Topic 2: Tiếng Trung HSK2 part 12
// t209  Topic 2: Tiếng Trung HSK2 part 13
// t208  Topic 2: Tiếng Trung HSK2 part 14
// t207  Topic 2: Tiếng Trung HSK2 part 15
// t206  Topic 2: Tiếng Trung HSK2 part 16
// t205  Topic 2: Tiếng Trung HSK2 part 17
// t204  Topic 2: Tiếng Trung HSK2 part 18
// t203  Topic 2: Tiếng Trung HSK2 part 19
// t202  Topic 2: Tiếng Trung HSK2 part 20
// t201  Topic 2: Tiếng Trung HSK2 part 21
// t200  Topic 2: Tiếng Trung HSK2 part 22
// t199  Topic 2: Tiếng Trung HSK2 part 23
// t198  Topic 2: Tiếng Trung HSK2 part 24
// t197  Topic 2: Tiếng Trung HSK2 part 25
// t196  Topic 2: Tiếng Trung HSK2 part 26
// t195  Topic 2: Tiếng Trung HSK2 part 27
// t194  Topic 2: Tiếng Trung HSK2 part 28
// t193  Topic 2: Tiếng Trung HSK2 part 29
// t192  Topic 2: Tiếng Trung HSK2 part 30
// t191  Topic 2: Tiếng Trung HSK2 part 31
// t190  Topic 2: Tiếng Trung HSK2 part 32
// t189  Topic 2: Tiếng Trung HSK2 part 33
// t188  Topic 2: Tiếng Trung HSK2 part 34
// t187  Topic 2: Tiếng Trung HSK2 part 35
// t186  Topic 2: Tiếng Trung HSK2 part 36
// t185  Topic 2: Tiếng Trung HSK2 part 37
// t184  Topic 2: Tiếng Trung HSK2 part 38
// t183  Topic 2: Tiếng Trung HSK2 part 39
// t182  Topic 1: Tiếng Trung HSK3 (Phần 1) part 1
// t181  Topic 1: Tiếng Trung HSK3 (Phần 1) part 2
// t180  Topic 1: Tiếng Trung HSK3 (Phần 1) part 3
// t179  Topic 1: Tiếng Trung HSK3 (Phần 1) part 4
// t178  Topic 1: Tiếng Trung HSK3 (Phần 1) part 5
// t177  Topic 1: Tiếng Trung HSK3 (Phần 1) part 6
// t176  Topic 1: Tiếng Trung HSK3 (Phần 1) part 7
// t175  Topic 1: Tiếng Trung HSK3 (Phần 1) part 8
// t174  Topic 1: Tiếng Trung HSK3 (Phần 1) part 9
// t173  Topic 1: Tiếng Trung HSK3 (Phần 1) part 10
// t172  Topic 1: Tiếng Trung HSK3 (Phần 1) part 11
// t171  Topic 1: Tiếng Trung HSK3 (Phần 1) part 12
// t170  Topic 1: Tiếng Trung HSK3 (Phần 1) part 13
// t169  Topic 1: Tiếng Trung HSK3 (Phần 1) part 14
// t168  Topic 1: Tiếng Trung HSK3 (Phần 1) part 15
// t167  Topic 1: Tiếng Trung HSK3 (Phần 1) part 16
// t166  Topic 1: Tiếng Trung HSK3 (Phần 1) part 17
// t165  Topic 1: Tiếng Trung HSK3 (Phần 1) part 18
// t164  Topic 1: Tiếng Trung HSK3 (Phần 1) part 19
// t163  Topic 1: Tiếng Trung HSK3 (Phần 1) part 20
// t162  Topic 1: Tiếng Trung HSK3 (Phần 1) part 21
// t161  Topic 1: Tiếng Trung HSK3 (Phần 1) part 22
// t160  Topic 1: Tiếng Trung HSK3 (Phần 1) part 23
// t159  Topic 1: Tiếng Trung HSK3 (Phần 1) part 24
// t158  Topic 1: Tiếng Trung HSK3 (Phần 1) part 25
// t157  Topic 2: Tiếng Trung HSK3 (Phần 2) part 1
// t156  Topic 2: Tiếng Trung HSK3 (Phần 2) part 2
// t155  Topic 2: Tiếng Trung HSK3 (Phần 2) part 3
// t154  Topic 2: Tiếng Trung HSK3 (Phần 2) part 4
// t153  Topic 2: Tiếng Trung HSK3 (Phần 2) part 5
// t152  Topic 2: Tiếng Trung HSK3 (Phần 2) part 6
// t151  Topic 2: Tiếng Trung HSK3 (Phần 2) part 7
// t150  Topic 2: Tiếng Trung HSK3 (Phần 2) part 8 (lần 1)
// t149  Topic 2: Tiếng Trung HSK3 (Phần 2) part 8 (lần 2)
// t148  Topic 2: Tiếng Trung HSK3 (Phần 2) part 9
// t147  Topic 2: Tiếng Trung HSK3 (Phần 2) part 10
// t146  Topic 2: Tiếng Trung HSK3 (Phần 2) part 11
// t145  Topic 2: Tiếng Trung HSK3 (Phần 2) part 12
// t144  Topic 2: Tiếng Trung HSK3 (Phần 2) part 13
// t143  Topic 2: Tiếng Trung HSK3 (Phần 2) part 14
// t142  Topic 2: Tiếng Trung HSK3 (Phần 2) part 15
// t141  Topic 2: Tiếng Trung HSK3 (Phần 2) part 16
// t140  Topic 2: Tiếng Trung HSK3 (Phần 2) part 18
// t139  Topic 2: Tiếng Trung HSK3 (Phần 2) part 19
// t138  Topic 2: Tiếng Trung HSK3 (Phần 2) part 20
// t137  Topic 2: Tiếng Trung HSK3 (Phần 2) part 21
// t136  Topic 2: Tiếng Trung HSK3 (Phần 2) part 23
// t135  Topic 1: Tiếng Trung HSK4 (Phần 1) part 1
// t134  Topic 1: Tiếng Trung HSK4 (Phần 1) part 2
// t133  Topic 1: Tiếng Trung HSK4 (Phần 1) part 3
// t132  Topic 1: Tiếng Trung HSK4 (Phần 1) part 4
// t131  Topic 1: Tiếng Trung HSK4 (Phần 1) part 5
// t130  Topic 1: Tiếng Trung HSK4 (Phần 1) part 6
// t129  Topic 1: Tiếng Trung HSK4 (Phần 1) part 7
// t128  Topic 1: Tiếng Trung HSK4 (Phần 1) part 8
// t127  Topic 1: Tiếng Trung HSK4 (Phần 1) part 9
// t126  Topic 1: Tiếng Trung HSK4 (Phần 1) part 10
// t125  Topic 1: Tiếng Trung HSK4 (Phần 1) part 11
// t124  Topic 1: Tiếng Trung HSK4 (Phần 1) part 12
// t123  Topic 1: Tiếng Trung HSK4 (Phần 1) part 13 (lần 1)
// t122  Topic 1: Tiếng Trung HSK4 (Phần 1) part 13 (lần 2)
// t121  Topic 1: Tiếng Trung HSK4 (Phần 1) part 14
// t120  Topic 1: Tiếng Trung HSK4 (Phần 1) part 15
// t119  Topic 1: Tiếng Trung HSK4 (Phần 1) part 16
// t118  Topic 1: Tiếng Trung HSK4 (Phần 1) part 17
// t117  Topic 1: Tiếng Trung HSK4 (Phần 1) part 18
// t116  Topic 1: Tiếng Trung HSK4 (Phần 1) part 19
// t115  Topic 1: Tiếng Trung HSK4 (Phần 1) part 21
// t114  Topic 1: Tiếng Trung HSK4 (Phần 1) part 22
// t113  Topic 1: Tiếng Trung HSK4 (Phần 1) part 23
// t112  Topic 1: Tiếng Trung HSK4 (Phần 1) part 24
// t111  Topic 1: Tiếng Trung HSK4 (Phần 1) part 25
// t110  Topic 2: Tiếng Trung HSK4 (Phần 2) part 1
// t109  Topic 2: Tiếng Trung HSK4 (Phần 2) part 2
// t108  Topic 2: Tiếng Trung HSK4 (Phần 2) part 3
// t107  Topic 2: Tiếng Trung HSK4 (Phần 2) part 4
// t106  Topic 2: Tiếng Trung HSK4 (Phần 2) part 5
// t105  Topic 2: Tiếng Trung HSK4 (Phần 2) part 6
// t104  Topic 2: Tiếng Trung HSK4 (Phần 2) part 7
// t103  Topic 2: Tiếng Trung HSK4 (Phần 2) part 8
// t102  Topic 2: Tiếng Trung HSK4 (Phần 2) part 9
// t101  Topic 2: Tiếng Trung HSK4 (Phần 2) part 10
// t100  Topic 2: Tiếng Trung HSK4 (Phần 2) part 11
// t99  Topic 2: Tiếng Trung HSK4 (Phần 2) part 12
// t98  Topic 2: Tiếng Trung HSK4 (Phần 2) part 13
// t97  Topic 2: Tiếng Trung HSK4 (Phần 2) part 14
// t96  Topic 2: Tiếng Trung HSK4 (Phần 2) part 15
// t95  Topic 2: Tiếng Trung HSK4 (Phần 2) part 16
// t94  Topic 2: Tiếng Trung HSK4 (Phần 2) part 17
// t93  Topic 2: Tiếng Trung HSK4 (Phần 2) part 18
// t92  Topic 2: Tiếng Trung HSK4 (Phần 2) part 19
// t91  Topic 2: Tiếng Trung HSK4 (Phần 2) part 20
// t90  Topic 2: Tiếng Trung HSK4 (Phần 2) part 21
// t89  Topic 2: Tiếng Trung HSK4 (Phần 2) part 22
// t88  Topic 2: Tiếng Trung HSK4 (Phần 2) part 23
// t87  Topic 2: Tiếng Trung HSK4 (Phần 2) part 24
// t86  Topic 2: Tiếng Trung HSK4 (Phần 2) part 25
// t85  Topic 1: Tiếng Trung HSK5 (Phần 1) part 1
// t84  Topic 1: Tiếng Trung HSK5 (Phần 1) part 2
// t83  Topic 1: Tiếng Trung HSK5 (Phần 1) part 3
// t82  Topic 1: Tiếng Trung HSK5 (Phần 1) part 4
// t81  Topic 1: Tiếng Trung HSK5 (Phần 1) part 6
// t80  Topic 1: Tiếng Trung HSK5 (Phần 1) part 7
// t79  Topic 1: Tiếng Trung HSK5 (Phần 1) part 8
// t78  Topic 1: Tiếng Trung HSK5 (Phần 1) part 9
// t77  Topic 1: Tiếng Trung HSK5 (Phần 1) part 10
// t76  Topic 1: Tiếng Trung HSK5 (Phần 1) part 11
// t75  Topic 1: Tiếng Trung HSK5 (Phần 1) part 12
// t74  Topic 1: Tiếng Trung HSK5 (Phần 1) part 13
// t73  Topic 1: Tiếng Trung HSK5 (Phần 1) part 14
// t72  Topic 1: Tiếng Trung HSK5 (Phần 1) part 15
// t71  Topic 1: Tiếng Trung HSK5 (Phần 1) part 16
// t70  Topic 1: Tiếng Trung HSK5 (Phần 1) part 17
// t69  Topic 1: Tiếng Trung HSK5 (Phần 1) part 18
// t68  Topic 1: Tiếng Trung HSK5 (Phần 1) part 19
// t67  Topic 1: Tiếng Trung HSK5 (Phần 1) part 20
// t66  Topic 1: Tiếng Trung HSK5 (Phần 1) part 21
// t65  Topic 1: Tiếng Trung HSK5 (Phần 1) part 22
// t64  Topic 1: Tiếng Trung HSK5 (Phần 1) part 23
// t63  Topic 1: Tiếng Trung HSK5 (Phần 1) part 24
// t62  Topic 1: Tiếng Trung HSK5 (Phần 1) part 25
// t61  Topic 1: Tiếng Trung HSK5 (Phần 1) part 26
// t60  Topic 1: Tiếng Trung HSK5 (Phần 1) part 27
// t59  Topic 1: Tiếng Trung HSK5 (Phần 1) part 28
// t58  Topic 1: Tiếng Trung HSK5 (Phần 1) part 29
// t57  Topic 1: Tiếng Trung HSK5 (Phần 1) part 30
// t56  Topic 2: Tiếng Trung HSK5 (Phần 2) part 1
// t55  Topic 2: Tiếng Trung HSK5 (Phần 2) part 2
// t54  Topic 2: Tiếng Trung HSK5 (Phần 2) part 3
// t53  Topic 2: Tiếng Trung HSK5 (Phần 2) part 4
// t52  Topic 2: Tiếng Trung HSK5 (Phần 2) part 5
// t51  Topic 2: Tiếng Trung HSK5 (Phần 2) part 6
// t50  Topic 2: Tiếng Trung HSK5 (Phần 2) part 7
// t49  Topic 2: Tiếng Trung HSK5 (Phần 2) part 8
// t48  Topic 2: Tiếng Trung HSK5 (Phần 2) part 9
// t47  Topic 2: Tiếng Trung HSK5 (Phần 2) part 10
// t46  Topic 2: Tiếng Trung HSK5 (Phần 2) part 11
// t45  Topic 2: Tiếng Trung HSK5 (Phần 2) part 12
// t44  Topic 2: Tiếng Trung HSK5 (Phần 2) part 13
// t43  Topic 2: Tiếng Trung HSK5 (Phần 2) part 14
// t42  Topic 2: Tiếng Trung HSK5 (Phần 2) part 15
// t41  Topic 2: Tiếng Trung HSK5 (Phần 2) part 16
// t40  Topic 2: Tiếng Trung HSK5 (Phần 2) part 17
// t39  Topic 2: Tiếng Trung HSK5 (Phần 2) part 18
// t38  Topic 2: Tiếng Trung HSK5 (Phần 2) part 19
// t37  Topic 2: Tiếng Trung HSK5 (Phần 2) part 20
// t36  Topic 2: Tiếng Trung HSK5 (Phần 2) part 21
// t35  Topic 2: Tiếng Trung HSK5 (Phần 2) part 22
// t34  Topic 2: Tiếng Trung HSK5 (Phần 2) part 23
// t33  Topic 2: Tiếng Trung HSK5 (Phần 2) part 24
// t32  Topic 6: Tiếng Trung HSK6 part 1
// t31  Topic 6: Tiếng Trung HSK6 part 2
// t30  Topic 6: Tiếng Trung HSK6 part 3
// t29  Topic 6: Tiếng Trung HSK6 part 4
// t28  Topic 6: Tiếng Trung HSK6 part 5
// t27  Topic 6: Tiếng Trung HSK6 part 6
// t26  Topic 6: Tiếng Trung HSK6 part 7
// t25  Topic 6: Tiếng Trung HSK6 part 8
// t24  Topic 6: Tiếng Trung HSK6 part 9
// t23  Topic 6: Tiếng Trung HSK6 part 10
// t22  Topic 6: Tiếng Trung HSK6 part 11
// t21  Topic 6: Tiếng Trung HSK6 part 12
// t20  Topic 6: Tiếng Trung HSK6 part 13
// t19  Topic 6: Tiếng Trung HSK6 part 14
// t18  Topic 6: Tiếng Trung HSK6 part 15
// t17  Topic 6: Tiếng Trung HSK6 part 16
// t16  Topic 6: Tiếng Trung HSK6 part 17
// t15  Topic 6: Tiếng Trung HSK6 part 20
// t14  Topic 6: Tiếng Trung HSK6 part 21
// t13  Topic 6: Tiếng Trung HSK6 part 22
// t12  Topic 6: Tiếng Trung HSK6 part 23
// t11  Topic 6: Tiếng Trung HSK6 part 24
// t10  Topic 6: Tiếng Trung HSK6 part 25
// t9  Topic 6: Tiếng Trung HSK6 part 26
// t7  Topic 6: Tiếng Trung HSK6 part 28
// t6  Topic 6: Tiếng Trung HSK6 part 29
// t5  Topic 6: Tiếng Trung HSK6 part 31
// t4  Topic 6: Tiếng Trung HSK6 part 32
// t3  Topic 6: Tiếng Trung HSK6 part 33
// t2  Topic 6: Tiếng Trung HSK6 part 34
// t1  Topic 6: Tiếng Trung HSK6 part 35
