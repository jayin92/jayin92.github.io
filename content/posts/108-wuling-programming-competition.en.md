---
title: "Problems from Wuling's 2019 Programming Contest"
description: "The problems and sample tests from the on-computer round of Wuling's 2019 informatics subject competition."
keywords: "Wuling Senior High School, science class, informatics, subject competition, programming contest"
date: 2019-09-13T22:07:39+08:00
tags: ["Wuling", "Computer Science"]
katex: true
aiTranslated: true
draft: false
---

## pA: Four dice
### Input
The numbers on four dice
### Output
1. If only two of the four dice have the same number, output the sum of the other two dice
2. If the four dice form two pairs, output the sum of the larger pair
3. If all four dice have the same number, output WIN
4. If only three of the dice have the same number, or all four are different, output R

### Sample input and output
| Sample input | Sample output |
|:--------:|:--------:|
|  1 1 1 1 |    WIN   |
|  1 1 1 3 |     R    |
|  1 2 3 4 |     R    |
|  1 1 2 2 |     4    |
|  1 2 3 3 |     3    |

## pB: Cutting a segment
### Input
A positive integer

### Output
The largest number of pieces you can cut the integer into, with no two pieces the same

### Sample input and output
| Sample input | Sample output |
|:--------:|:--------:|
|  1 |    1   |
|  10 |     4    |
|  7 |     3    |
|  15 |     5    |
|  60 |     10    |

**Hint:**
- 1 = 1
- 10 = 1 + 2 + 3 +4
- 7 = 1 + 2 + 4
- 16 = 1 + 2 + 3 + 4 + 6
- 60 = 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 + 15

## pC: Palindrome check

We call a string a palindrome if it looks exactly the same after you reverse it.

For example:
AABBAA, baab, aba, 12321, and 12a21 are all palindromes,
and apple is not

### Input
A lot of strings

### Output
If the string is a palindrome, output `YES`. Otherwise, output `NO`

## pD: Spiral matrix

We call the thing below a clockwise spiral matrix of width 7
```
001,002,003,004,005,006,007
024,025,026,027,028,029,008
023,040,041,042,043,030,009
022,039,048,049,044,031,010
021,038,047,046,045,032,011
020,037,036,035,034,033,012
019,018,017,016,015,014,013
```

And this one is a counterclockwise spiral matrix of width 7
```
001,024,023,022,021,020,019
002,025,040,039,038,037,018
003,026,041,048,047,036,017
004,027,042,049,046,035,016
005,028,043,044,045,034,015
006,029,030,031,032,033,014
007,008,009,010,011,012,013
```

### Input
Two positive integers $n, m$ ($n \leq 30, m = 1, 2$)

$n$ is the width of the spiral matrix

$m$ is the direction of the spiral matrix (clockwise when $m = 1$, counterclockwise when $m = 2$)

### Output

The spiral matrix separated by commas, with every number padded with 0 to three digits. Note that there can't be a comma at the end of a line.

### Sample input and output
| Sample input | Sample output |
|:--------:|:---------:|
| 10 1 | 001,002,003,004,005,006,007,008,009,010 036,037,038,039,040,041,042,043,044,011 035,064,065,066,067,068,069,070,045,012 034,063,084,085,086,087,088,071,046,013 033,062,083,096,097,098,089,072,047,014 032,061,082,095,100,099,090,073,048,015 031,060,081,094,093,092,091,074,049,016 030,059,080,079,078,077,076,075,050,017 029,058,057,056,055,054,053,052,051,018 028,027,026,025,024,023,022,021,020,019 |
| 10 2 | 001,036,035,034,033,032,031,030,029,028 002,037,064,063,062,061,060,059,058,027 003,038,065,084,083,082,081,080,057,026 004,039,066,085,096,095,094,079,056,025 005,040,067,086,097,100,093,078,055,024 006,041,068,087,098,099,092,077,054,023 007,042,069,088,089,090,091,076,053,022 008,043,070,071,072,073,074,075,052,021 009,044,045,046,047,048,049,050,051,020 010,011,012,013,014,015,016,017,018,019 |

## pE: Adding fractions

Given two fractions, add them and reduce the result to its simplest form.

### Input
a/b c/d (a, b, c, d are all positive integers)

### Output
e/f 

$((e,f)=1)$


### Sample input and output
| Sample input | Sample output |
|:--------:|:--------:|
| 1/3 1/2 | 5/6 |
| 2/1 1/2 | 5/2 |
| 2/1 3/1 | 5/1 |
| 1/3 1/12 | 5/12 |


## Comments

No surprise, the problems in Wuling's informatics competition are pretty simple. To get into the top five, you probably need to solve all of them.
