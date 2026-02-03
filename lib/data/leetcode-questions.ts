import { WrittenQuestion } from '@/lib/types';

export type QuestionCategory =
    | 'Arrays & Hashing'
    | 'Two Pointers'
    | 'Sliding Window'
    | 'Stack'
    | 'Binary Search'
    | 'Linked List'
    | 'Trees'
    | 'Dynamic Programming'
    | 'System Design';

export const LEETCODE_CATEGORIES: QuestionCategory[] = [
    'Arrays & Hashing',
    'Two Pointers',
    'Sliding Window',
    'Stack',
    'Binary Search',
    'Linked List',
    'Trees',
    'Dynamic Programming',
    'System Design'
];

export const LEETCODE_QUESTIONS: Record<QuestionCategory, WrittenQuestion[]> = {
    'Arrays & Hashing': [
        { id: 'lc_arr_1', topic: 'Arrays & Hashing', question: 'Contains Duplicate: Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.', evaluation_criteria: ['Hash Set usage', 'Time O(n)', 'Space O(n)'] },
        {
            id: 'lc_arr_2',
            topic: 'Arrays & Hashing',
            question: 'Valid Anagram: Given two strings s and t, return true if t is an anagram of s, and false otherwise.',
            evaluation_criteria: ['Hash Map / Array counting', 'Time O(n)', 'Space O(1) or O(26)'],
            starterCode: 'function isAnagram(s, t) {\n    // Your code here\n};',
            testCases: [
                { input: 's = "anagram", t = "nagaram"', expected: 'true', hidden: false },
                { input: 's = "rat", t = "car"', expected: 'false', hidden: false }
            ],
            similarQuestions: ['Group Anagrams', 'Palindrome Permutation']
        },
        {
            id: 'lc_arr_3',
            topic: 'Arrays & Hashing',
            question: 'Two Sum: Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
            evaluation_criteria: ['Hash Map', 'One pass', 'Time O(n)'],
            starterCode: 'function twoSum(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (map.has(complement)) {\n            return [map.get(complement), i];\n        }\n        map.set(nums[i], i);\n    }\n    return [];\n};',
            testCases: [
                { input: 'nums = [2,7,11,15], target = 9', expected: '[0,1]', hidden: false },
                { input: 'nums = [3,2,4], target = 6', expected: '[1,2]', hidden: false },
                { input: 'nums = [3,3], target = 6', expected: '[0,1]', hidden: false }
            ],
            similarQuestions: ['3Sum', '4Sum', 'Two Sum II']
        },
        { id: 'lc_arr_4', topic: 'Arrays & Hashing', question: 'Group Anagrams: Given an array of strings strs, group the anagrams together. You can return the answer in any order.', evaluation_criteria: ['Sorting key or Char count key', 'Hash Map'] },
        { id: 'lc_arr_5', topic: 'Arrays & Hashing', question: 'Top K Frequent Elements: Given an integer array nums and an integer k, return the k most frequent elements.', evaluation_criteria: ['Bucket Sort or Heap', 'Time O(n) or O(n log k)'] },
        { id: 'lc_arr_6', topic: 'Arrays & Hashing', question: 'Product of Array Except Self: Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].', evaluation_criteria: ['Prefix/Suffix products', 'No division', 'O(1) extra space'] },
        { id: 'lc_arr_7', topic: 'Arrays & Hashing', question: 'Valid Sudoku: Determine if a 9 x 9 Sudoku board is valid. Only the filled cells need to be validated according to the following rules.', evaluation_criteria: ['Hash Sets for rows/cols/boxes'] },
        { id: 'lc_arr_8', topic: 'Arrays & Hashing', question: 'Encode and Decode Strings: Design an algorithm to encode a list of strings to a string. The encoded string is then sent over the network and is decoded back to the original list of strings.', evaluation_criteria: ['Delimiter usage', 'Handling special chars'] },
        { id: 'lc_arr_9', topic: 'Arrays & Hashing', question: 'Longest Consecutive Sequence: Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence.', evaluation_criteria: ['Hash Set', 'Time O(n)', 'Intelligent sequence start check'] },
        { id: 'lc_arr_10', topic: 'Arrays & Hashing', question: 'Find All Numbers Disappeared in an Array: Given an array nums of n integers where nums[i] is in the range [1, n], return an array of all the integers in the range [1, n] that do not appear in nums.', evaluation_criteria: ['In-place marking', 'Space O(1)'] },
        { id: 'lc_arr_11', topic: 'Arrays & Hashing', question: 'Majority Element: Given an array nums of size n, return the majority element (appears more than n/2 times).', evaluation_criteria: ['Boyer-Moore Voting Algorithm', 'Time O(n)', 'Space O(1)'] },
        { id: 'lc_arr_12', topic: 'Arrays & Hashing', question: 'Sort Colors: Given an array nums with n objects colored red, white, or blue, sort them in-place so that objects of the same color are adjacent.', evaluation_criteria: ['Dutch National Flag algorithm', 'One pass', 'Space O(1)'] },
        { id: 'lc_arr_13', topic: 'Arrays & Hashing', question: 'Subarray Sum Equals K: Given an array of integers nums and an integer k, return the total number of subarrays whose sum equals to k.', evaluation_criteria: ['Prefix Sum', 'Hash Map'] },
        { id: 'lc_arr_14', topic: 'Arrays & Hashing', question: 'Next Permutation: Implement next permutation, which rearranges numbers into the lexicographically next greater permutation of numbers.', evaluation_criteria: ['Scanning from right', 'Swapping', 'Reversing'] },
        { id: 'lc_arr_15', topic: 'Arrays & Hashing', question: 'First Missing Positive: Given an unsorted integer array nums, return the smallest missing positive integer.', evaluation_criteria: ['Index as hash key', 'Time O(n)', 'Space O(1)'] }
    ],
    'Two Pointers': [
        { id: 'lc_tp_1', topic: 'Two Pointers', question: 'Valid Palindrome: A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.', evaluation_criteria: ['Two pointers from ends'] },
        { id: 'lc_tp_2', topic: 'Two Pointers', question: 'Two Sum II - Input Array Is Sorted: Given a 1-indexed array of integers numbers that is already sorted in non-decreasing order, find two numbers such that they add up to a specific target number.', evaluation_criteria: ['Shrinking window', 'Time O(n)'] },
        { id: 'lc_tp_3', topic: 'Two Pointers', question: '3Sum: Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.', evaluation_criteria: ['Sorting', 'Fix one and use 2Sum', 'Handling duplicates'] },
        { id: 'lc_tp_4', topic: 'Two Pointers', question: 'Container With Most Water: You are given an integer array height of length n. Find two lines that together with the x-axis form a container, such that the container contains the most water.', evaluation_criteria: ['Greedy approach', 'Move shorter pointer'] },
        { id: 'lc_tp_5', topic: 'Two Pointers', question: 'Trapping Rain Water: Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.', evaluation_criteria: ['Max height left/right', 'Space O(1) optimization'] },
        { id: 'lc_tp_6', topic: 'Two Pointers', question: 'Move Zeroes: Given an integer array nums, move all 0s to the end of it while maintaining the relative order of the non-zero elements.', evaluation_criteria: ['In-place', 'Minimize writes'] },
        { id: 'lc_tp_7', topic: 'Two Pointers', question: 'Remove Duplicates from Sorted Array: Given an integer array nums sorted in non-decreasing order, remove the duplicates in-place such that each unique element appears only once.', evaluation_criteria: ['In-place', 'Return new length'] },
        { id: 'lc_tp_8', topic: 'Two Pointers', question: 'Squares of a Sorted Array: Given an integer array nums sorted in non-decreasing order, return an array of the squares of each number sorted in non-decreasing order.', evaluation_criteria: ['Two pointers from ends', 'Merge-like fill'] },
        { id: 'lc_tp_9', topic: 'Two Pointers', question: 'Valid Palindrome II: Given a string s, return true if the s can be palindrome after deleting at most one character from it.', evaluation_criteria: ['Try deleting left vs right', 'Recursive verification'] },
        { id: 'lc_tp_10', topic: 'Two Pointers', question: 'Boats to Save People: You are given an array people where people[i] is the weight of the ith person, and an infinite number of boats where each boat can carry a maximum weight of limit.', evaluation_criteria: ['Sorting', 'Greedy pairing'] },
        { id: 'lc_tp_11', topic: 'Two Pointers', question: '4Sum: Given an array nums of n integers, return an array of all the unique quadruplets [nums[a], nums[b], nums[c], nums[d]] such that sums to target.', evaluation_criteria: ['Generalize kSum'] },
        { id: 'lc_tp_12', topic: 'Two Pointers', question: 'Minimize Maximum Pair Sum in Array: The pair sum of a pair (a,b) is equal to a + b. The maximum pair sum is the largest pair sum in a list of pairs.', evaluation_criteria: ['Sorting', 'Pair smallest with largest'] },
        { id: 'lc_tp_13', topic: 'Two Pointers', question: 'Array With Elements Not Equal to Average of Neighbors: You are given a 0-indexed array nums of distinct integers. Rearrange the elements in the array such that every element in the rearranged array is not equal to the average of its neighbors.', evaluation_criteria: ['Wiggle sort approach'] },
        { id: 'lc_tp_14', topic: 'Two Pointers', question: 'Rotate Array: Given an integer array nums, rotate the array to the right by k steps, where k is non-negative.', evaluation_criteria: ['Reverse parts', 'In-place'] },
        { id: 'lc_tp_15', topic: 'Two Pointers', question: 'Backspace String Compare: Given two strings s and t, return true if they are equal when both are typed into empty text editors. # means a backspace character.', evaluation_criteria: ['Process from back', 'O(1) space'] }
    ],
    'Sliding Window': [
        { id: 'lc_sw_1', topic: 'Sliding Window', question: 'Best Time to Buy and Sell Stock: You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.', evaluation_criteria: ['Track min price', 'Track max profit'] },
        { id: 'lc_sw_2', topic: 'Sliding Window', question: 'Longest Substring Without Repeating Characters: Given a string s, find the length of the longest substring without repeating characters.', evaluation_criteria: ['Hash Map / Set', 'Window resize'] },
        { id: 'lc_sw_3', topic: 'Sliding Window', question: 'Longest Repeating Character Replacement: You are given a string s and an integer k. You can choose any character of the string and change it to any other uppercase English character.', evaluation_criteria: ['Max count tracking', 'Window size constraint'] },
        { id: 'lc_sw_4', topic: 'Sliding Window', question: 'Permutation in String: Given two strings s1 and s2, return true if s2 contains a permutation of s1, or false otherwise.', evaluation_criteria: ['Fixed window size', 'Frequency array'] },
        { id: 'lc_sw_5', topic: 'Sliding Window', question: 'Minimum Window Substring: Given two strings s and t of lengths m and n, return the minimum window substring of s such that every character in t (including duplicates) is included in the window.', evaluation_criteria: ['Expand and shrink', 'Char counter'] },
        { id: 'lc_sw_6', topic: 'Sliding Window', question: 'Sliding Window Maximum: You are given an array of integers nums, there is a sliding window of size k which is moving from the very left of the array to the very right.', evaluation_criteria: ['Monotonic Deque'] },
        { id: 'lc_sw_7', topic: 'Sliding Window', question: 'Max Consecutive Ones III: Given a binary array nums and an integer k, return the maximum number of consecutive 1s in the array if you can flip at most k 0s.', evaluation_criteria: ['Count zeros in window'] },
        { id: 'lc_sw_8', topic: 'Sliding Window', question: 'Fruit Into Baskets: You generally want to find the longest subarray that contains at most 2 unique elements.', evaluation_criteria: ['Hash Map size check'] },
        { id: 'lc_sw_9', topic: 'Sliding Window', question: 'Maximum Average Subarray I: You are given an integer array consisting of n elements, and an integer k.', evaluation_criteria: ['Fixed window sum'] },
        { id: 'lc_sw_10', topic: 'Sliding Window', question: 'Find All Anagrams in a String: Given two strings s and p, return an array of all the start indices of ps anagrams in s.', evaluation_criteria: ['Fixed window', 'Frequency match'] },
        { id: 'lc_sw_11', topic: 'Sliding Window', question: 'Minimum Size Subarray Sum: Given an array of positive integers nums and a positive integer target, return the minimal length of a subarray whose sum is greater than or equal to target.', evaluation_criteria: ['Shrinkable window'] },
        { id: 'lc_sw_12', topic: 'Sliding Window', question: 'Frequency of the Most Frequent Element: The frequency of an element is the number of times it occurs in an array. You are given an integer array nums and an integer k.', evaluation_criteria: ['Sorting + Window', 'Math (total increments)'] },
        { id: 'lc_sw_13', topic: 'Sliding Window', question: 'Longest Subarray of 1s After Deleting One Element: Given a binary array nums, you should delete one element from it.', evaluation_criteria: ['Similar to Max Consecutive Ones'] },
        { id: 'lc_sw_14', topic: 'Sliding Window', question: 'Identify the logic for "Maximum Points You Can Obtain from Cards".', evaluation_criteria: ['Window from ends vs Total - Window'] },
        { id: 'lc_sw_15', topic: 'Sliding Window', question: 'Contains Duplicate II: Given an integer array nums and an integer k, return true if there are two distinct indices i and j in the array such that nums[i] == nums[j] and abs(i - j) <= k.', evaluation_criteria: ['Sliding Set/Map'] }
    ],
    'Stack': [
        { id: 'lc_st_1', topic: 'Stack', question: 'Valid Parentheses: Given a string s containing just the characters (, ), {, }, [ and ], determine if the input string is valid.', evaluation_criteria: ['Matching map'] },
        { id: 'lc_st_2', topic: 'Stack', question: 'Min Stack: Design a stack that supports push, pop, top, and retrieving the minimum element in constant time.', evaluation_criteria: ['Auxiliary stack'] },
        { id: 'lc_st_3', topic: 'Stack', question: 'Evaluate Reverse Polish Notation: Evaluate the value of an arithmetic expression in Reverse Polish Notation.', evaluation_criteria: ['Operands on stack', 'Operators consume'] },
        { id: 'lc_st_4', topic: 'Stack', question: 'Generate Parentheses: Given n pairs of parentheses, write a function to generate all combinations of well-formed parentheses.', evaluation_criteria: ['Backtracking vs Stack state'] },
        { id: 'lc_st_5', topic: 'Stack', question: 'Daily Temperatures: Given an array of integers temperatures represents the daily temperatures, return an array answer such that answer[i] is the number of days you have to wait after the ith day to get a warmer temperature.', evaluation_criteria: ['Monotonic Stack (Decreasing)'] },
        { id: 'lc_st_6', topic: 'Stack', question: 'Car Fleet: There are n cars going to the same destination along a one-lane road. The destination is target miles away.', evaluation_criteria: ['Sorting by pos', 'Time comparison'] },
        { id: 'lc_st_7', topic: 'Stack', question: 'Largest Rectangle in Histogram: Given an array of integers heights representing the histogram\'s bar height where the width of each bar is 1, return the area of the largest rectangle in the histogram.', evaluation_criteria: ['Monotonic Stack (Increasing)', 'Sentinel values'] },
        { id: 'lc_st_8', topic: 'Stack', question: 'Implement Queue using Stacks: Implement a first in first out (FIFO) queue using only two stacks.', evaluation_criteria: ['Amortized O(1)'] },
        { id: 'lc_st_9', topic: 'Stack', question: 'Decode String: Given an encoded string, return its decoded string. Example: 3[a]2[bc] -> aaabcbc.', evaluation_criteria: ['Multiple stacks (count & string)'] },
        { id: 'lc_st_10', topic: 'Stack', question: 'Remove All Adjacent Duplicates In String: You are given a string s consisting of lowercase English letters. A duplicate removal consists of choosing two adjacent and equal letters and removing them.', evaluation_criteria: ['String modification via stack'] },
        { id: 'lc_st_11', topic: 'Stack', question: 'Asteroid Collision: We are given an array asteroids of integers representing asteroids in a row.', evaluation_criteria: ['Collision logic', 'Stack persistence'] },
        { id: 'lc_st_12', topic: 'Stack', question: 'Online Stock Span: Design an algorithm that collects daily price quotes for some stock and returns the span of that stock\'s price for the current day.', evaluation_criteria: ['Monotonic Stack'] },
        { id: 'lc_st_13', topic: 'Stack', question: 'Simplify Path: Given a string path, which is an absolute path (starting with a slash /) to a file or directory in a Unix-style file system, convert it to the simplified canonical path.', evaluation_criteria: ['Split by slash', 'Handle . and ..'] },
        { id: 'lc_st_14', topic: 'Stack', question: '132 Pattern: Given an array of n integers nums, a 132 pattern is a subsequence of three integers nums[i], nums[j] and nums[k] such that i < j < k and nums[i] < nums[k] < nums[j].', evaluation_criteria: ['Monotonic Stack', 'Track "k" value'] },
        { id: 'lc_st_15', topic: 'Stack', question: 'Basic Calculator: Given a string s representing a valid expression, implement a basic calculator to evaluate it.', evaluation_criteria: ['Stack for operators/signs', 'Parentheses handling'] }
    ],
    'Binary Search': [
        { id: 'lc_bs_1', topic: 'Binary Search', question: 'Binary Search: Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums.', evaluation_criteria: ['O(log n)'] },
        { id: 'lc_bs_2', topic: 'Binary Search', question: 'Search a 2D Matrix: Write an efficient algorithm that searches for a value target in an m x n integer matrix.', evaluation_criteria: ['Treat as 1D array or Row then Col'] },
        { id: 'lc_bs_3', topic: 'Binary Search', question: 'Koko Eating Bananas: Koko loves to eat bananas. There are n piles of bananas, the ith pile has piles[i] bananas.', evaluation_criteria: ['BS on Answer Space'] },
        { id: 'lc_bs_4', topic: 'Binary Search', question: 'Find Minimum in Rotated Sorted Array: Suppose an array of length n sorted in ascending order is rotated between 1 and n times.', evaluation_criteria: ['Compare mid with right'] },
        { id: 'lc_bs_5', topic: 'Binary Search', question: 'Search in Rotated Sorted Array: There is an integer array nums sorted in ascending order (with distinct values).', evaluation_criteria: ['Determine sorted half'] },
        { id: 'lc_bs_6', topic: 'Binary Search', question: 'Time Based Key-Value Store: Design a time-based key-value data structure that can store multiple values for the same key at different time stamps and retrieve the key\'s value at a certain timestamp.', evaluation_criteria: ['Map with BS'] },
        { id: 'lc_bs_7', topic: 'Binary Search', question: 'Median of Two Sorted Arrays: Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.', evaluation_criteria: ['Log(m+n)'] },
        { id: 'lc_bs_8', topic: 'Binary Search', question: 'First Bad Version: You are a product manager and currently leading a team to develop a new product.', evaluation_criteria: ['Standard BS boundary'] },
        { id: 'lc_bs_9', topic: 'Binary Search', question: 'Peak Index in a Mountain Array: An array arr a mountain if the following properties hold...', evaluation_criteria: ['Check slope'] },
        { id: 'lc_bs_10', topic: 'Binary Search', question: 'Search Insert Position: Given a sorted array of distinct integers and a target value, return the index if the target is found. If not, return the index where it would be if it were inserted in order.', evaluation_criteria: ['Lower bound'] },
        { id: 'lc_bs_11', topic: 'Binary Search', question: 'Find Peak Element: A peak element is an element that is strictly greater than its neighbors.', evaluation_criteria: ['Log n complexity'] },
        { id: 'lc_bs_12', topic: 'Binary Search', question: 'Capacity To Ship Packages Within D Days: A conveyor belt has packages that must be shipped from one port to another within days days.', evaluation_criteria: ['BS on Answer'] },
        { id: 'lc_bs_13', topic: 'Binary Search', question: 'Split Array Largest Sum: Given an array nums which consists of non-negative integers and an integer m, you can split the array into m non-empty continuous subarrays.', evaluation_criteria: ['BS on Answer'] },
        { id: 'lc_bs_14', topic: 'Binary Search', question: 'Single Element in a Sorted Array: You are given a sorted array consisting of only integers where every element appears exactly twice, except for one element which appears exactly once.', evaluation_criteria: ['Check indices parity'] },
        { id: 'lc_bs_15', topic: 'Binary Search', question: 'Arranging Coins: You have n coins and you want to build a staircase with these coins.', evaluation_criteria: ['Math or BS'] }
    ],
    'Linked List': [
        { id: 'lc_ll_1', topic: 'Linked List', question: 'Reverse Linked List: Given the head of a singly linked list, reverse the list, and return the reversed list.', evaluation_criteria: ['Iterative', 'Recursive'] },
        { id: 'lc_ll_2', topic: 'Linked List', question: 'Merge Two Sorted Lists: You are given the heads of two sorted linked lists list1 and list2.', evaluation_criteria: ['Dummy head', 'Pointer manipulation'] },
        { id: 'lc_ll_3', topic: 'Linked List', question: 'Reorder List: You are given the head of a singly linked-list. The list can be represented as: L0 → L1 → … → Ln - 1 → Ln.', evaluation_criteria: ['Find mid', 'Reverse second half', 'Merge'] },
        { id: 'lc_ll_4', topic: 'Linked List', question: 'Remove Nth Node From End of List: Given the head of a linked list, remove the nth node from the end of the list and return its head.', evaluation_criteria: ['Two pointers (fast/slow)'] },
        { id: 'lc_ll_5', topic: 'Linked List', question: 'Copy List with Random Pointer: A linked list of length n is given such that each node contains an additional random pointer.', evaluation_criteria: ['Hash Map', 'Interweaving nodes'] },
        { id: 'lc_ll_6', topic: 'Linked List', question: 'Add Two Numbers: You are given two non-empty linked lists representing two non-negative integers.', evaluation_criteria: ['Carry handling', 'Digit math'] },
        { id: 'lc_ll_7', topic: 'Linked List', question: 'Linked List Cycle: Given head, the head of a linked list, determine if the linked list has a cycle in it.', evaluation_criteria: ['Floyd’s Cycle Finding (Tortoise and Hare)'] },
        { id: 'lc_ll_8', topic: 'Linked List', question: 'Find the Duplicate Number: Given an array of integers nums containing n + 1 integers where each integer is in the range [1, n] inclusive.', evaluation_criteria: ['Floyd’s Cycle detection on array indices'] },
        { id: 'lc_ll_9', topic: 'Linked List', question: 'LRU Cache: Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.', evaluation_criteria: ['Hash Map + Doubly Linked List'] },
        { id: 'lc_ll_10', topic: 'Linked List', question: 'Merge k Sorted Lists: You are given an array of k linked-lists lists, each linked-list is sorted in ascending order.', evaluation_criteria: ['Min Heap', 'Divide and Conquer'] },
        { id: 'lc_ll_11', topic: 'Linked List', question: 'Reverse Nodes in k-Group: Given the head of a linked list, reverse the nodes of the list k at a time, and return the modified list.', evaluation_criteria: ['Complex pointer management'] },
        { id: 'lc_ll_12', topic: 'Linked List', question: 'Palindrome Linked List: Given the head of a singly linked list, return true if it is a palindrome.', evaluation_criteria: ['Find mid, reverse second half, compare'] },
        { id: 'lc_ll_13', topic: 'Linked List', question: 'Intersection of Two Linked Lists: Given the heads of two singly linked-lists headA and headB, return the node at which the two lists intersect.', evaluation_criteria: ['Align lengths / Pointer switching'] },
        { id: 'lc_ll_14', topic: 'Linked List', question: 'Sort List: Given the head of a linked list, return the list after sorting it in ascending order.', evaluation_criteria: ['Merge Sort (O(n log n))'] },
        { id: 'lc_ll_15', topic: 'Linked List', question: 'Swap Nodes in Pairs: Given a linked list, swap every two adjacent nodes and return its head.', evaluation_criteria: ['Recursion vs Iteration'] }
    ],
    'Trees': [
        { id: 'lc_tr_1', topic: 'Trees', question: 'Invert Binary Tree: Given the root of a binary tree, invert the tree, and return its root.', evaluation_criteria: ['Recursive swap'] },
        { id: 'lc_tr_2', topic: 'Trees', question: 'Maximum Depth of Binary Tree: Given the root of a binary tree, return its maximum depth.', evaluation_criteria: ['DFS', 'BFS'] },
        { id: 'lc_tr_3', topic: 'Trees', question: 'Diameter of Binary Tree: Given the root of a binary tree, return the length of the diameter of the tree.', evaluation_criteria: ['DFS returning height', 'Update max diameter'] },
        { id: 'lc_tr_4', topic: 'Trees', question: 'Balanced Binary Tree: Given a binary tree, determine if it is height-balanced.', evaluation_criteria: ['Bottom-up DFS'] },
        { id: 'lc_tr_5', topic: 'Trees', question: 'Same Tree: Given the roots of two binary trees p and q, write a function to check if they are the same or not.', evaluation_criteria: ['Recursive structure check'] },
        { id: 'lc_tr_6', topic: 'Trees', question: 'Subtree of Another Tree: Given the roots of two binary trees root and subRoot, return true if there is a subtree of root with the same structure and node values of subRoot.', evaluation_criteria: ['Serialized string or DFS'] },
        { id: 'lc_tr_7', topic: 'Trees', question: 'Lowest Common Ancestor of a Binary Search Tree: Given a binary search tree (BST), find the lowest common ancestor (LCA) node of two given nodes in the BST.', evaluation_criteria: ['BST property usage'] },
        { id: 'lc_tr_8', topic: 'Trees', question: 'Binary Tree Level Order Traversal: Given the root of a binary tree, return the level order traversal of its nodes values.', evaluation_criteria: ['BFS with Queue'] },
        { id: 'lc_tr_9', topic: 'Trees', question: 'Binary Tree Right Side View: Given the root of a binary tree, imagine yourself standing on the right side of it, return the values of the nodes you can see ordered from top to bottom.', evaluation_criteria: ['BFS or DFS (Right first)'] },
        { id: 'lc_tr_10', topic: 'Trees', question: 'Count Good Nodes in Binary Tree: Given a binary tree root, a node X in the tree is named good if in the path from root to X there are no nodes with a value greater than X.', evaluation_criteria: ['DFS carrying max value'] },
        { id: 'lc_tr_11', topic: 'Trees', question: 'Validate Binary Search Tree: Given the root of a binary tree, determine if it is a valid binary search tree (BST).', evaluation_criteria: ['DFS with ranges (min, max)'] },
        { id: 'lc_tr_12', topic: 'Trees', question: 'Kth Smallest Element in a BST: Given the root of a binary search tree, and an integer k, return the kth smallest value (1-indexed) of all the values of the nodes in the tree.', evaluation_criteria: ['In-order traversal'] },
        { id: 'lc_tr_13', topic: 'Trees', question: 'Construct Binary Tree from Preorder and Inorder Traversal: Given two integer arrays preorder and inorder where preorder is the preorder traversal of a binary tree and inorder is the inorder traversal of the same tree, construct and return the binary tree.', evaluation_criteria: ['Recursive index mapping'] },
        { id: 'lc_tr_14', topic: 'Trees', question: 'Binary Tree Maximum Path Sum: A path in a binary tree is a sequence of nodes where each pair of adjacent nodes in the sequence has an edge connecting them.', evaluation_criteria: ['DFS max gain'] },
        { id: 'lc_tr_15', topic: 'Trees', question: 'Serialize and Deserialize Binary Tree: Serialization is the process of converting a data structure or object into a sequence of bits so that it can be stored in a file or memory buffer.', evaluation_criteria: ['Preorder string', 'Queue'] }
    ],
    'Dynamic Programming': [
        { id: 'lc_dp_1', topic: 'Dynamic Programming', question: 'Climbing Stairs: You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps.', evaluation_criteria: ['Fibonacci sequence'] },
        { id: 'lc_dp_2', topic: 'Dynamic Programming', question: 'Min Cost Climbing Stairs: You are given an integer array cost where cost[i] is the cost of ith step on a staircase.', evaluation_criteria: ['min(step-1, step-2) + cost'] },
        { id: 'lc_dp_3', topic: 'Dynamic Programming', question: 'House Robber: You are a professional robber planning to rob houses along a street. Adjacent houses have security systems connected.', evaluation_criteria: ['max(current+skip, previous)'] },
        { id: 'lc_dp_4', topic: 'Dynamic Programming', question: 'House Robber II: You are a professional robber planning to rob houses along a street. The houses are arranged in a circle.', evaluation_criteria: ['Compare 0 to n-1 and 1 to n'] },
        { id: 'lc_dp_5', topic: 'Dynamic Programming', question: 'Longest Palindromic Substring: Given a string s, return the longest palindromic substring in s.', evaluation_criteria: ['Expand from center or DP table'] },
        { id: 'lc_dp_6', topic: 'Dynamic Programming', question: 'Palindromic Substrings: Given a string s, return the number of palindromic substrings in it.', evaluation_criteria: ['Expand from center count'] },
        { id: 'lc_dp_7', topic: 'Dynamic Programming', question: 'Decode Ways: A message containing letters from A-Z can be encoded into numbers using the mapping A->1 ... Z->26.', evaluation_criteria: ['Handle zeros', '1-step and 2-step checks'] },
        { id: 'lc_dp_8', topic: 'Dynamic Programming', question: 'Coin Change: You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money.', evaluation_criteria: ['Min coins DP array'] },
        { id: 'lc_dp_9', topic: 'Dynamic Programming', question: 'Maximum Product Subarray: Given an integer array nums, find a subarray that has the largest product, and return the product.', evaluation_criteria: ['Track min and max product'] },
        { id: 'lc_dp_10', topic: 'Dynamic Programming', question: 'Word Break: Given a string s and a dictionary of strings wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.', evaluation_criteria: ['1D DP boolean array'] },
        { id: 'lc_dp_11', topic: 'Dynamic Programming', question: 'Longest Increasing Subsequence: Given an integer array nums, return the length of the longest strictly increasing subsequence.', evaluation_criteria: ['O(n^2) DP or O(n log n) Patience Sorting'] },
        { id: 'lc_dp_12', topic: 'Dynamic Programming', question: 'Partition Equal Subset Sum: Given an integer array nums, return true if you can partition the array into two subsets such that the sum of the elements in both subsets is equal.', evaluation_criteria: ['Knapsack variation'] },
        { id: 'lc_dp_13', topic: 'Dynamic Programming', question: 'Unique Paths: There is a robot on an m x n grid. The robot is initially located at the top-left corner (i.e., grid[0][0]).', evaluation_criteria: ['2D DP or Combinatorics'] },
        { id: 'lc_dp_14', topic: 'Dynamic Programming', question: 'Longest Common Subsequence: Given two strings text1 and text2, return the length of their longest common subsequence.', evaluation_criteria: ['2D DP grid'] },
        { id: 'lc_dp_15', topic: 'Dynamic Programming', question: 'Best Time to Buy and Sell Stock with Cooldown: You are given an array prices where prices[i] is the price of a given stock on the ith day.', evaluation_criteria: ['State machine (Hold, Sold, Rest)'] }
    ],
    'System Design': [
        {
            id: 'lc_sd_1',
            topic: 'System Design',
            question: 'Design a URL Shortener (like TinyURL).',
            evaluation_criteria: ['Hashing', 'Database choice', 'Key Generation'],
            starterCode: '# write your system design here using markdown\n\n## 1. Requirements\n\n## 2. API Design\n\n## 3. Database Schema\n\n## 4. Algorithms',
            testCases: [],
            similarQuestions: ['Design Pastebin', 'Design Google Drive']
        },
        { id: 'lc_sd_2', topic: 'System Design', question: 'Design Pastebin.', evaluation_criteria: ['Storage API', 'Paste expiration', 'Analytics'] },
        { id: 'lc_sd_3', topic: 'System Design', question: 'Design Instagram.', evaluation_criteria: ['Feed generation', 'Image storage', 'Follow model'] },
        { id: 'lc_sd_4', topic: 'System Design', question: 'Design Dropbox / Google Drive.', evaluation_criteria: ['Chunking', 'Synchronization', 'Conflict resolution'] },
        { id: 'lc_sd_5', topic: 'System Design', question: 'Design Facebook Messenger / WhatsApp.', evaluation_criteria: ['Real-time protocols (WebSockets)', 'Message persistence', 'Group chat'] },
        { id: 'lc_sd_6', topic: 'System Design', question: 'Design Twitter.', evaluation_criteria: ['Fan-out service', 'Timeline generation', 'Caching strategies'] },
        { id: 'lc_sd_7', topic: 'System Design', question: 'Design YouTube / Netflix.', evaluation_criteria: ['CDN', 'Adaptive bitrate streaming', 'Recommendation engine'] },
        { id: 'lc_sd_8', topic: 'System Design', question: 'Design a Web Crawler.', evaluation_criteria: ['Politeness', 'Deduplication', 'Distributed architecture'] },
        { id: 'lc_sd_9', topic: 'System Design', question: 'Design an API Rate Limiter.', evaluation_criteria: ['Token bucket', 'Leaky bucket', 'Distributed counting'] },
        { id: 'lc_sd_10', topic: 'System Design', question: 'Design a Key-Value Store.', evaluation_criteria: ['Consistent hashing', 'Replication', 'CAP theorem'] },
        { id: 'lc_sd_11', topic: 'System Design', question: 'Design a notification system.', evaluation_criteria: ['Push vs Pull', 'Queues', 'Reliability'] },
        { id: 'lc_sd_12', topic: 'System Design', question: 'Design an autocomplete system (Typeahead).', evaluation_criteria: ['Tries', 'Ranking', 'Caching'] },
        { id: 'lc_sd_13', topic: 'System Design', question: 'Design Uber / Lyft.', evaluation_criteria: ['Geospatial index (QuadTree/Geohash)', 'Matching algorithms'] },
        { id: 'lc_sd_14', topic: 'System Design', question: 'Design a Payment System.', evaluation_criteria: ['ACID transactions', 'Idempotency', 'Reconciliation'] },
        { id: 'lc_sd_15', topic: 'System Design', question: 'Design a Leaderboard.', evaluation_criteria: ['Redis Sorted Sets', 'Real-time updates'] }
    ]
};
