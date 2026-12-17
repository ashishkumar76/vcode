// Seed problems for VCode. All judged problems read from stdin and write to stdout.
// Expected outputs were generated from reference solutions.
// `legacy: true` marks the four problems that existed in the original project.

const problems = [
    {
        "slug": "two-sum",
        "title": "Two Sum",
        "difficulty": "Easy",
        "topic": "Array",
        "description": "Given an array of integers nums and an integer target, return the indices of two numbers whose sum equals the target.\n\nInput format (stdin):\nLine 1: n, the number of elements.\nLine 2: n space-separated integers.\nLine 3: target.\n\nOutput format (stdout):\nThe two indices i and j (i < j), separated by a space.",
        "examples": [
            {
                "input": "4\n2 7 11 15\n9",
                "output": "0 1",
                "explanation": "nums[0] + nums[1] = 2 + 7 = 9."
            }
        ],
        "constraints": [
            "2 <= nums.length <= 10⁴",
            "-10⁹ <= nums[i] <= 10⁹",
            "Only one valid answer exists."
        ],
        "hints": [
            "Try using a hash table to store previously seen values."
        ],
        "tags": [
            "Array",
            "Hash Table"
        ],
        "legacy": true,
        "testCases": [
            {
                "order": 1,
                "input": "4\n2 7 11 15\n9\n",
                "expectedOutput": "0 1",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "3\n3 2 4\n6\n",
                "expectedOutput": "1 2",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "2\n3 3\n6\n",
                "expectedOutput": "0 1",
                "isHidden": false
            },
            {
                "order": 4,
                "input": "5\n1 8 12 3 7\n10\n",
                "expectedOutput": "3 4",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "4\n5 75 25 10\n100\n",
                "expectedOutput": "1 2",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "add-two-numbers",
        "title": "Add Two Numbers",
        "difficulty": "Medium",
        "topic": "Linked List",
        "description": "Given two non-empty linked lists representing two non-negative integers, add the two numbers and return the result as a linked list. The digits are stored in reverse order.\n\nInput format (stdin):\nLine 1: n, the number of digits in the first list.\nLine 2: n digits of the first list.\nLine 3: m, the number of digits in the second list.\nLine 4: m digits of the second list.\n\nOutput format (stdout):\nThe digits of the resulting list, separated by spaces.",
        "examples": [
            {
                "input": "3\n2 4 3\n3\n5 6 4",
                "output": "7 0 8",
                "explanation": "342 + 465 = 807."
            }
        ],
        "constraints": [
            "The number of nodes in each linked list is between 1 and 100.",
            "0 <= Node.val <= 9.",
            "The linked lists represent numbers without leading zeros except for the number 0."
        ],
        "hints": [
            "Add the digits one position at a time and keep track of carry."
        ],
        "tags": [
            "Linked List",
            "Math"
        ],
        "legacy": true,
        "legacyDescription": "Given two non-empty linked lists representing two non-negative integers, add the two numbers and return the result as a linked list.",
        "testCases": [
            {
                "order": 1,
                "input": "3\n2 4 3\n3\n5 6 4\n",
                "expectedOutput": "7 0 8",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "1\n0\n1\n0\n",
                "expectedOutput": "0",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "7\n9 9 9 9 9 9 9\n4\n9 9 9 9\n",
                "expectedOutput": "8 9 9 9 0 0 0 1",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "2\n1 8\n1\n0\n",
                "expectedOutput": "1 8",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "1\n5\n1\n5\n",
                "expectedOutput": "0 1",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "merge-k-sorted-lists",
        "title": "Merge K Sorted Lists",
        "difficulty": "Hard",
        "topic": "Heap, Linked List",
        "description": "Given an array of k sorted linked lists, merge all the linked lists into one sorted linked list.\n\nInput format (stdin):\nLine 1: k, the number of lists.\nNext k lines: the length of the list followed by its values.\n\nOutput format (stdout):\nThe merged values separated by spaces (an empty line if there are none).",
        "examples": [
            {
                "input": "3\n3 1 4 5\n3 1 3 4\n2 2 6",
                "output": "1 1 2 3 4 4 5 6"
            }
        ],
        "constraints": [
            "k is the number of linked lists.",
            "Each linked list is sorted in ascending order.",
            "The total number of nodes across all lists is limited."
        ],
        "hints": [
            "A min-heap can efficiently give you the smallest current node."
        ],
        "tags": [
            "Heap",
            "Linked List",
            "Divide and Conquer"
        ],
        "legacy": true,
        "legacyDescription": "Given an array of k sorted linked lists, merge all the linked lists into one sorted linked list.",
        "testCases": [
            {
                "order": 1,
                "input": "3\n3 1 4 5\n3 1 3 4\n2 2 6\n",
                "expectedOutput": "1 1 2 3 4 4 5 6",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "2\n0\n1 1\n",
                "expectedOutput": "1",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "3\n3 -5 0 9\n2 -10 -2\n3 3 3 3\n",
                "expectedOutput": "-10 -5 -2 0 3 3 3 9",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "4\n1 1\n1 2\n1 3\n1 4\n",
                "expectedOutput": "1 2 3 4",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "1\n3 7 8 9\n",
                "expectedOutput": "7 8 9",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "valid-parentheses",
        "title": "Valid Parentheses",
        "difficulty": "Easy",
        "topic": "Stack",
        "description": "Given a string containing brackets, determine whether the brackets are correctly matched and properly nested.\n\nInput format (stdin):\nLine 1: the string s.\n\nOutput format (stdout):\ntrue if s is valid, otherwise false.",
        "examples": [
            {
                "input": "()",
                "output": "true"
            },
            {
                "input": "([)]",
                "output": "false"
            }
        ],
        "constraints": [
            "1 <= s.length <= 10⁴",
            "s consists only of parentheses, brackets, and braces."
        ],
        "hints": [
            "Use a stack to store opening brackets and match them with closing brackets."
        ],
        "tags": [
            "Stack",
            "String"
        ],
        "legacy": true,
        "legacyDescription": "Given a string containing brackets, determine whether the brackets are correctly matched and properly nested.",
        "testCases": [
            {
                "order": 1,
                "input": "()[]{}\n",
                "expectedOutput": "true",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "(]\n",
                "expectedOutput": "false",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "([)]\n",
                "expectedOutput": "false",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "{[]}\n",
                "expectedOutput": "true",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "([]{}){[()]}\n",
                "expectedOutput": "true",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "best-time-to-buy-and-sell-stock",
        "title": "Best Time to Buy and Sell Stock",
        "difficulty": "Easy",
        "topic": "Array",
        "description": "You are given the price of a stock on each day. Choose one day to buy and a later day to sell to maximise your profit. Return the maximum profit, or 0 if no profit is possible.\n\nInput format (stdin):\nLine 1: n, the number of days.\nLine 2: n space-separated prices.\n\nOutput format (stdout):\nThe maximum profit.",
        "examples": [
            {
                "input": "6\n7 1 5 3 6 4",
                "output": "5",
                "explanation": "Buy at 1 and sell at 6."
            },
            {
                "input": "5\n7 6 4 3 1",
                "output": "0",
                "explanation": "Prices only fall, so no transaction is made."
            }
        ],
        "constraints": [
            "1 <= n <= 10⁵",
            "0 <= prices[i] <= 10⁴"
        ],
        "hints": [
            "Track the lowest price seen so far while scanning once."
        ],
        "tags": [
            "Array",
            "Dynamic Programming"
        ],
        "testCases": [
            {
                "order": 1,
                "input": "6\n7 1 5 3 6 4\n",
                "expectedOutput": "5",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "5\n7 6 4 3 1\n",
                "expectedOutput": "0",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "3\n2 4 1\n",
                "expectedOutput": "2",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "10\n1 2 3 4 5 6 7 8 9 10\n",
                "expectedOutput": "9",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "200\n1824 409 4506 4012 3657 2286 1679 8935 1424 9674 6912 520 488 1535 3582 3811 8279 9863 434 9195 3257 8928 6873 3611 7359 9654 4557 106 2615 6924 5574 4552 2547 3527 5514 1674 1519 6224 1584 5881 5635 9891 4333 711 7527 8785 2045 6201 1291 9044 4803 5925 9459 3150 1139 750 3733 4741 1307 3814 1654 6227 4554 7428 5977 2664 6065 5820 3432 4374 1169 9980 2803 8751 4010 2677 7573 6216 4422 9125 3598 5313 916 3752 525 5168 6572 4386 1084 3456 9292 5155 3483 8179 6482 7517 2340 4339 2287 4040 9197 8830 4304 9577 7019 9560 6543 5930 3593 2266 8348 8085 1489 771 1796 2504 2621 6916 9771 1040 6304 6252 9763 7668 8669 4119 9064 188 1876 8797 4371 5573 1827 4808 7123 2591 7433 53 4315 8201 2927 8317 1743 4889 8317 9977 3258 2504 6126 2646 8837 8689 9 9813 5310 8005 319 1832 5947 5038 3923 949 3946 9295 1290 1403 7962 1133 8727 2060 2103 7787 9007 2705 4342 8645 9938 6932 3470 8835 3295 5107 6537 6118 7177 8479 7397 1982 4061 3681 1049 5539 344 9638 9075 3770 9641 3608 117 1163\n",
                "expectedOutput": "9929",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "maximum-subarray",
        "title": "Maximum Subarray",
        "difficulty": "Medium",
        "topic": "Dynamic Programming",
        "description": "Find the contiguous, non-empty subarray with the largest sum and return that sum.\n\nInput format (stdin):\nLine 1: n.\nLine 2: n space-separated integers.\n\nOutput format (stdout):\nThe largest subarray sum.",
        "examples": [
            {
                "input": "9\n-2 1 -3 4 -1 2 1 -5 4",
                "output": "6",
                "explanation": "The subarray 4 -1 2 1 has the largest sum."
            }
        ],
        "constraints": [
            "1 <= n <= 10⁵",
            "-10⁴ <= nums[i] <= 10⁴"
        ],
        "hints": [
            "Kadane's algorithm: extend the current run or start again at each element."
        ],
        "tags": [
            "Array",
            "Dynamic Programming",
            "Divide and Conquer"
        ],
        "testCases": [
            {
                "order": 1,
                "input": "9\n-2 1 -3 4 -1 2 1 -5 4\n",
                "expectedOutput": "6",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "1\n1\n",
                "expectedOutput": "1",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "5\n5 4 -1 7 8\n",
                "expectedOutput": "23",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "3\n-3 -1 -2\n",
                "expectedOutput": "-1",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "500\n449 292 -880 -532 -862 854 -936 760 -324 -855 52 -513 -430 370 -6 -562 104 -730 481 915 807 169 180 -32 -503 606 -32 653 -167 -611 -807 -802 349 -118 -275 -133 -159 -44 769 493 -890 379 338 323 -799 -876 -176 491 -306 639 764 -777 -491 -608 -611 98 -82 -713 -136 -625 -430 -53 -489 790 890 -846 -93 654 764 753 127 -800 -897 335 107 712 -970 984 -809 897 543 738 -516 -660 -168 -6 -15 -563 770 -179 848 -880 -663 -224 -996 -201 -457 897 605 607 -69 -416 -134 426 960 496 604 138 355 471 -4 -683 -612 -393 -555 983 -881 186 506 110 -876 531 -358 -883 -898 196 -24 29 882 746 87 -678 -884 967 40 -836 743 -620 -860 218 -861 382 765 -519 -174 -755 928 823 166 -496 185 217 -919 268 -833 -142 346 195 157 70 -353 914 -466 -582 371 466 -357 -512 -457 -190 -732 375 321 -386 -64 -353 902 539 916 -852 -981 -62 272 153 -796 -850 101 -564 36 -457 -729 911 -286 804 -860 800 -500 -244 -417 -677 -103 707 112 440 -381 252 652 339 83 -984 367 673 135 -387 908 358 -788 922 798 -725 -459 -764 822 -781 520 133 -682 -443 -423 238 -569 469 -298 -584 407 298 746 -460 35 0 -486 854 859 732 -896 -811 299 -133 698 -434 -910 -993 -317 579 -733 304 -464 -670 518 -96 129 445 -125 148 -981 -771 -846 935 808 415 851 -695 117 -927 709 -244 192 131 -697 -120 -739 -915 -369 -254 841 910 630 991 762 -919 840 -268 -570 396 -489 365 -790 -276 597 146 810 791 -168 994 271 534 -684 895 904 -516 770 -668 999 638 660 -638 805 -156 -950 -633 508 893 -320 602 906 -157 642 371 769 505 660 -492 -454 -674 612 436 -779 -217 786 -921 758 -37 -545 -592 672 880 -58 -284 -375 680 628 784 -534 -544 -952 351 -605 -184 -328 -430 770 -858 980 583 -429 -281 313 43 -182 391 727 98 -322 923 -944 -764 796 987 -466 -635 189 971 -457 -922 -778 221 -111 -293 492 610 -358 -107 241 47 -764 -212 842 180 -611 -479 -910 451 -107 -997 64 895 651 102 406 473 925 519 509 373 -597 -255 -117 -857 943 360 885 -324 276 -358 358 736 -745 474 843 -385 38 -367 365 -164 -332 -176 427 -395 135 -740 -608 -139 361 925 -224 387 532 848 -644 260 165 -384 -169 122 707 -1000 -378 -413 -570 -120 609 187 242 340 -341 -48 -96 -95 383 -563 46 -31 625 845 965 630 507 -653 349 -827 -419 55 359 296 268 -314 -809 676 949 538 -519 377 -365 -540 651 -593 -699 -950 -906 -499\n",
                "expectedOutput": "18929",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "climbing-stairs",
        "title": "Climbing Stairs",
        "difficulty": "Easy",
        "topic": "Dynamic Programming",
        "description": "You are climbing a staircase with n steps. Each time you can climb 1 or 2 steps. In how many distinct ways can you reach the top?\n\nInput format (stdin):\nLine 1: n.\n\nOutput format (stdout):\nThe number of distinct ways.",
        "examples": [
            {
                "input": "3",
                "output": "3",
                "explanation": "1+1+1, 1+2 and 2+1."
            }
        ],
        "constraints": [
            "1 <= n <= 45"
        ],
        "hints": [
            "The answer for n depends only on the answers for n-1 and n-2."
        ],
        "tags": [
            "Math",
            "Dynamic Programming",
            "Memoization"
        ],
        "testCases": [
            {
                "order": 1,
                "input": "2\n",
                "expectedOutput": "2",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "3\n",
                "expectedOutput": "3",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "1\n",
                "expectedOutput": "1",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "10\n",
                "expectedOutput": "89",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "45\n",
                "expectedOutput": "1836311903",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "longest-substring-without-repeating-characters",
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium",
        "topic": "Sliding Window",
        "description": "Given a string s, find the length of the longest substring that contains no repeated characters.\n\nInput format (stdin):\nLine 1: the string s (no spaces).\n\nOutput format (stdout):\nThe length of the longest such substring.",
        "examples": [
            {
                "input": "abcabcbb",
                "output": "3",
                "explanation": "The answer is \"abc\"."
            }
        ],
        "constraints": [
            "1 <= s.length <= 5 * 10⁴",
            "s consists of English letters, digits and symbols."
        ],
        "hints": [
            "Move a left pointer past the previous occurrence of a repeated character."
        ],
        "tags": [
            "String",
            "Hash Table",
            "Sliding Window"
        ],
        "testCases": [
            {
                "order": 1,
                "input": "abcabcbb\n",
                "expectedOutput": "3",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "bbbbb\n",
                "expectedOutput": "1",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "pwwkew\n",
                "expectedOutput": "3",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "dvdf\n",
                "expectedOutput": "3",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "abcdefghijklmnopqrstuvwxyzabc\n",
                "expectedOutput": "26",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "merge-intervals",
        "title": "Merge Intervals",
        "difficulty": "Medium",
        "topic": "Sorting",
        "description": "Given a list of intervals, merge all overlapping intervals and output the non-overlapping intervals that cover every input interval, sorted by start.\n\nInput format (stdin):\nLine 1: n, the number of intervals.\nNext n lines: start and end of each interval.\n\nOutput format (stdout):\nOne merged interval per line as \"start end\".",
        "examples": [
            {
                "input": "4\n1 3\n2 6\n8 10\n15 18",
                "output": "1 6\n8 10\n15 18",
                "explanation": "[1,3] and [2,6] overlap."
            }
        ],
        "constraints": [
            "1 <= n <= 10⁴",
            "0 <= start <= end <= 10⁴"
        ],
        "hints": [
            "Sort by start, then merge into the last interval you kept."
        ],
        "tags": [
            "Array",
            "Sorting"
        ],
        "testCases": [
            {
                "order": 1,
                "input": "4\n1 3\n2 6\n8 10\n15 18\n",
                "expectedOutput": "1 6\n8 10\n15 18",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "2\n1 4\n4 5\n",
                "expectedOutput": "1 5",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "2\n1 4\n0 4\n",
                "expectedOutput": "0 4",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "3\n5 7\n1 2\n3 4\n",
                "expectedOutput": "1 2\n3 4\n5 7",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "5\n1 10\n2 3\n4 5\n6 7\n11 12\n",
                "expectedOutput": "1 10\n11 12",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "trapping-rain-water",
        "title": "Trapping Rain Water",
        "difficulty": "Hard",
        "topic": "Two Pointers",
        "description": "Given n non-negative integers representing an elevation map where each bar has width 1, compute how much water it can trap after raining.\n\nInput format (stdin):\nLine 1: n.\nLine 2: n space-separated heights.\n\nOutput format (stdout):\nThe total units of trapped water.",
        "examples": [
            {
                "input": "12\n0 1 0 2 1 0 1 3 2 1 2 1",
                "output": "6"
            }
        ],
        "constraints": [
            "1 <= n <= 2 * 10⁴",
            "0 <= height[i] <= 10⁵"
        ],
        "hints": [
            "Water above a bar is bounded by the smaller of the tallest bars to its left and right."
        ],
        "tags": [
            "Array",
            "Two Pointers",
            "Stack"
        ],
        "testCases": [
            {
                "order": 1,
                "input": "12\n0 1 0 2 1 0 1 3 2 1 2 1\n",
                "expectedOutput": "6",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "6\n4 2 0 3 2 5\n",
                "expectedOutput": "9",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "1\n1\n",
                "expectedOutput": "0",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "5\n5 4 3 2 1\n",
                "expectedOutput": "0",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "300\n30 39 49 4 29 26 40 36 12 45 44 24 31 25 15 9 41 44 0 48 49 6 49 27 14 11 44 33 29 3 35 15 7 29 8 29 42 33 35 38 20 48 28 39 46 32 27 35 28 10 47 30 28 16 48 15 40 17 49 49 33 31 40 15 17 28 4 45 18 15 17 21 20 34 5 8 9 14 24 44 9 45 13 4 26 26 21 34 29 26 3 13 26 24 49 37 44 1 48 36 24 30 0 22 19 48 24 26 34 47 47 34 38 14 31 14 17 27 31 1 24 21 42 43 25 46 10 29 8 39 34 1 25 37 36 42 1 5 41 27 8 29 11 3 16 24 20 13 29 20 21 48 24 17 48 26 16 5 30 1 47 34 3 22 14 41 4 49 41 2 48 1 15 12 1 39 9 15 8 30 42 7 36 13 29 44 16 49 23 10 38 38 47 45 7 49 10 19 6 37 1 19 36 43 24 25 45 12 4 37 44 40 15 6 44 49 19 43 38 7 50 36 50 2 22 34 27 42 23 4 32 41 21 0 26 31 6 27 23 40 29 45 9 27 11 46 33 41 17 39 34 49 30 29 27 46 37 17 20 15 5 17 28 15 48 29 36 39 42 24 21 1 31 20 11 31 13 22 16 21 17 38 44 17 35 0 33 12 5 15 46 26 31 35 48 15 44 30 41 45\n",
                "expectedOutput": "6667",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "binary-search",
        "title": "Binary Search",
        "difficulty": "Easy",
        "topic": "Binary Search",
        "description": "Given a sorted array of distinct integers and a target, return the index of the target, or -1 if it is not present. Aim for O(log n).\n\nInput format (stdin):\nLine 1: n.\nLine 2: n sorted integers.\nLine 3: target.\n\nOutput format (stdout):\nThe index of target, or -1.",
        "examples": [
            {
                "input": "6\n-1 0 3 5 9 12\n9",
                "output": "4"
            }
        ],
        "constraints": [
            "1 <= n <= 10⁴",
            "All values are distinct and sorted in ascending order."
        ],
        "hints": [
            "Compare the target with the middle element and discard half of the range."
        ],
        "tags": [
            "Array",
            "Binary Search"
        ],
        "testCases": [
            {
                "order": 1,
                "input": "6\n-1 0 3 5 9 12\n9\n",
                "expectedOutput": "4",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "6\n-1 0 3 5 9 12\n2\n",
                "expectedOutput": "-1",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "1\n5\n5\n",
                "expectedOutput": "0",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "7\n1 3 5 7 9 11 13\n1\n",
                "expectedOutput": "0",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "667\n0 3 6 9 12 15 18 21 24 27 30 33 36 39 42 45 48 51 54 57 60 63 66 69 72 75 78 81 84 87 90 93 96 99 102 105 108 111 114 117 120 123 126 129 132 135 138 141 144 147 150 153 156 159 162 165 168 171 174 177 180 183 186 189 192 195 198 201 204 207 210 213 216 219 222 225 228 231 234 237 240 243 246 249 252 255 258 261 264 267 270 273 276 279 282 285 288 291 294 297 300 303 306 309 312 315 318 321 324 327 330 333 336 339 342 345 348 351 354 357 360 363 366 369 372 375 378 381 384 387 390 393 396 399 402 405 408 411 414 417 420 423 426 429 432 435 438 441 444 447 450 453 456 459 462 465 468 471 474 477 480 483 486 489 492 495 498 501 504 507 510 513 516 519 522 525 528 531 534 537 540 543 546 549 552 555 558 561 564 567 570 573 576 579 582 585 588 591 594 597 600 603 606 609 612 615 618 621 624 627 630 633 636 639 642 645 648 651 654 657 660 663 666 669 672 675 678 681 684 687 690 693 696 699 702 705 708 711 714 717 720 723 726 729 732 735 738 741 744 747 750 753 756 759 762 765 768 771 774 777 780 783 786 789 792 795 798 801 804 807 810 813 816 819 822 825 828 831 834 837 840 843 846 849 852 855 858 861 864 867 870 873 876 879 882 885 888 891 894 897 900 903 906 909 912 915 918 921 924 927 930 933 936 939 942 945 948 951 954 957 960 963 966 969 972 975 978 981 984 987 990 993 996 999 1002 1005 1008 1011 1014 1017 1020 1023 1026 1029 1032 1035 1038 1041 1044 1047 1050 1053 1056 1059 1062 1065 1068 1071 1074 1077 1080 1083 1086 1089 1092 1095 1098 1101 1104 1107 1110 1113 1116 1119 1122 1125 1128 1131 1134 1137 1140 1143 1146 1149 1152 1155 1158 1161 1164 1167 1170 1173 1176 1179 1182 1185 1188 1191 1194 1197 1200 1203 1206 1209 1212 1215 1218 1221 1224 1227 1230 1233 1236 1239 1242 1245 1248 1251 1254 1257 1260 1263 1266 1269 1272 1275 1278 1281 1284 1287 1290 1293 1296 1299 1302 1305 1308 1311 1314 1317 1320 1323 1326 1329 1332 1335 1338 1341 1344 1347 1350 1353 1356 1359 1362 1365 1368 1371 1374 1377 1380 1383 1386 1389 1392 1395 1398 1401 1404 1407 1410 1413 1416 1419 1422 1425 1428 1431 1434 1437 1440 1443 1446 1449 1452 1455 1458 1461 1464 1467 1470 1473 1476 1479 1482 1485 1488 1491 1494 1497 1500 1503 1506 1509 1512 1515 1518 1521 1524 1527 1530 1533 1536 1539 1542 1545 1548 1551 1554 1557 1560 1563 1566 1569 1572 1575 1578 1581 1584 1587 1590 1593 1596 1599 1602 1605 1608 1611 1614 1617 1620 1623 1626 1629 1632 1635 1638 1641 1644 1647 1650 1653 1656 1659 1662 1665 1668 1671 1674 1677 1680 1683 1686 1689 1692 1695 1698 1701 1704 1707 1710 1713 1716 1719 1722 1725 1728 1731 1734 1737 1740 1743 1746 1749 1752 1755 1758 1761 1764 1767 1770 1773 1776 1779 1782 1785 1788 1791 1794 1797 1800 1803 1806 1809 1812 1815 1818 1821 1824 1827 1830 1833 1836 1839 1842 1845 1848 1851 1854 1857 1860 1863 1866 1869 1872 1875 1878 1881 1884 1887 1890 1893 1896 1899 1902 1905 1908 1911 1914 1917 1920 1923 1926 1929 1932 1935 1938 1941 1944 1947 1950 1953 1956 1959 1962 1965 1968 1971 1974 1977 1980 1983 1986 1989 1992 1995 1998\n1998\n",
                "expectedOutput": "666",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "number-of-islands",
        "title": "Number of Islands",
        "difficulty": "Medium",
        "topic": "Graph",
        "description": "Given a grid of '1' (land) and '0' (water), count the islands. An island is land connected horizontally or vertically.\n\nInput format (stdin):\nLine 1: rows and columns.\nNext rows lines: a string of 0s and 1s.\n\nOutput format (stdout):\nThe number of islands.",
        "examples": [
            {
                "input": "4 5\n11000\n11000\n00100\n00011",
                "output": "3"
            }
        ],
        "constraints": [
            "1 <= rows, columns <= 300"
        ],
        "hints": [
            "Flood-fill each island you find with BFS or DFS so it is counted once."
        ],
        "tags": [
            "Graph",
            "Breadth-First Search",
            "Depth-First Search",
            "Matrix"
        ],
        "testCases": [
            {
                "order": 1,
                "input": "4 5\n11110\n11010\n11000\n00000\n",
                "expectedOutput": "1",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "4 5\n11000\n11000\n00100\n00011\n",
                "expectedOutput": "3",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "1 1\n1\n",
                "expectedOutput": "1",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "3 5\n10101\n01010\n10101\n",
                "expectedOutput": "8",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "20 30\n110010101111111111100010000111\n001010100100101001111100110011\n000010001011111100001000000011\n110011100101000100001110111111\n001110000100111011011111001111\n101011101011001110010111000010\n100010011111101010001111011101\n111111001010111101001010100100\n111101111000100100101001011110\n010000101001111011001111111011\n001111011001101001000110100111\n000110111101000110101011111001\n010011100001100001111010111010\n110101101100100001000000010010\n010000010100100100111010011001\n110110010001111110001101111101\n111101000010100101110111000100\n110101010011110001000001111011\n100000011111110011011100100010\n011100110010101010101111101010\n",
                "expectedOutput": "32",
                "isHidden": true
            }
        ]
    },
    {
        "slug": "edit-distance",
        "title": "Edit Distance",
        "difficulty": "Hard",
        "topic": "Dynamic Programming",
        "description": "Given two words, return the minimum number of insertions, deletions and replacements needed to turn the first word into the second.\n\nInput format (stdin):\nLine 1: word1.\nLine 2: word2.\n\nOutput format (stdout):\nThe minimum number of operations.",
        "examples": [
            {
                "input": "horse\nros",
                "output": "3",
                "explanation": "horse → rorse → rose → ros."
            }
        ],
        "constraints": [
            "1 <= word1.length, word2.length <= 500",
            "Words contain lowercase English letters."
        ],
        "hints": [
            "dp[i][j] is the distance between the first i letters of word1 and the first j letters of word2."
        ],
        "tags": [
            "String",
            "Dynamic Programming"
        ],
        "testCases": [
            {
                "order": 1,
                "input": "horse\nros\n",
                "expectedOutput": "3",
                "isHidden": false
            },
            {
                "order": 2,
                "input": "intention\nexecution\n",
                "expectedOutput": "5",
                "isHidden": false
            },
            {
                "order": 3,
                "input": "a\nb\n",
                "expectedOutput": "1",
                "isHidden": true
            },
            {
                "order": 4,
                "input": "kitten\nsitting\n",
                "expectedOutput": "3",
                "isHidden": true
            },
            {
                "order": 5,
                "input": "dinitrophenylhydrazine\nbenzalphenylhydrazone\n",
                "expectedOutput": "7",
                "isHidden": true
            }
        ]
    }
];

export default problems;
