---
title: "P vs NP"
description: "What P, NP, NP-complete, and NP-hard mean, and some problems that are proven to be NP-complete"
date: 2019-08-20
keywords: "computer science, P vs NP"
tags: ["Computer Science", "Math", "Algorithms"]
katex: true
aiTranslated: true
draft: false
---

## Before we start

I actually wrote this for a computer science study group. After I finished, I realized that it could also count as a blog post, so here it is.

This post is mainly about P, NP, NP-complete, and NP-hard, and some problems that are proven to be NP-complete.

## Time complexity

It's just a function that describes how long an algorithm runs.

Simply put, say there is an algorithm, and you give it an input of size n. If it takes at most $6n^3+5n^2+2n+1$ time to finish, we say its time complexity is $O(n^3)$. We call this $O()$ big O notation, or asymptotic notation. It uses another (usually simpler) function to describe an asymptotic upper bound on how fast a function grows.

There is also something called worst-case complexity, written as $T(n)$.

Insertion sort is a sorting algorithm, and its time complexity is $O(n^2)$. Below is insertion sort in Python. Can you see why it's $O(n^2)$?

```python
def insertionSort(arr):   
    # Traverse through 1 to len(arr)
    for i in range(1, len(arr)):   
        key = arr[i]   
        # Move elements of arr[0...i-1],        
        while j >= 0 and key < arr[j] : 
                arr[j+1] = arr[j] 
                j -= 1
        arr[j+1] = key 
```

We won't talk much about sorting algorithms today, because our topic is P vs NP.

## P

P stands for polynomial. If a problem can be solved in polynomial time ($O(1), O(\log n), O(n^2), O(n \log n), O(n^3), O(n^4)$... are all polynomial time), we say that it's a P problem.

### The maximum problem

Given a set of integers, what is its maximum?

This is obviously $O(n)$, so we can say $\text{maximum problem} \in P$.

``` python
def maximum(a):
    Max = a[0]
    for item in a:
        if item > Max:
            Max = item
    return Max
```


```cpp
int maximum(int arr[], int len){
    max = arr[0];
    for(int i = 1;i < len;i++){
        if(arr[i] > max){
            max = arr[i];
        }
    }
    return max
}
```

## NP

NP is not short for non-polynomial. It's short for non-deterministic polynomial.

If we can check in polynomial time whether something is a solution to a problem, we say that it's an NP problem.

Obviously, every problem that is $\in$ P must also be $\in$ NP, so P $\subset$ NP.

### The maximum problem

The maximum problem is obviously $\in$ NP. Checking a solution takes $O(n)$.

### The median problem

Given a sequence, find its median.

This problem is $\in$ P (the time complexity is $O(n \log n)$), and also $\in$ NP (the time complexity is $O(n)$).

## NP Hard

The informal definition of NP-hard is: at least as hard as the hardest problems in NP. A more formal one is: if every NP problem can be reduced to some problem H in polynomial time, we say that H is NP-hard.

If a problem X can be reduced to a problem Y in polynomial time, we can write $X\leq _{P}Y$. So as long as we solve Y, we can use its solution to solve X.

Note that an NP-hard problem is not necessarily an NP problem.

For example, the subset sum problem and 3-SAT, which we will talk about soon, are NP-hard.

## NP Complete

If a problem is $\in$ NP and also $\in$ NP-hard, we call it NP-complete. These problems are the least likely to be reduced to P. A lot of people mix up NP and NP-complete at first, so be careful.

### The subset sum problem

Given a finite set of integers, find any non-empty subset that sums to zero.

The complexity of brute force is $O(2^n)$.

The complexity of the DP algorithm is $O(n(P-N))$, where $P$ is the sum of all the positive numbers in the set and $N$ is the sum of all the negative ones.

```cpp
// Returns true if there is a subset of set[] with sun equal to given sum
bool isSubsetSum(int set[], int n, int sum) {
    // The value of subset[i][j] will be true if there is a subset of set[0..j-1]
    //  with sum equal to i
    bool subset[sum+1][n+1];
 
    // If sum is 0, then answer is true
    for (int i = 0; i <= n; i++)
      subset[0][i] = true;
 
    // If sum is not 0 and set is empty, then answer is false
    for (int i = 1; i <= sum; i++)
      subset[i][0] = false;
 
     // Fill the subset table in botton up manner
     for (int i = 1; i <= sum; i++)
     {
       for (int j = 1; j <= n; j++)
       {
        //
         subset[i][j] = subset[i][j-1];
         if (i >= set[j-1])
           subset[i][j] = subset[i][j] || subset[i - set[j-1]][j-1];
       }
     }
     return subset[sum][n];
}
```

### 3-SAT

Say we have a bunch of booleans (you can think of a boolean as a data type that only has 1 (True) and 0 (False)) $x_1, x_2, x_3, \ldots, x_n$, and we put them together in CNF (Conjunctive Normal Form).

$$ \Phi = (x_1 || !x_2 || x_3) \text{ and } (!x_2 || !x_4 || x_5) \text{ and } (x_1 || !x_3 || x_5) \text{ and } (x_2 || x_6 || !x_7) $$

The 3-SAT problem asks if there is a combination of boolean values that makes this whole CNF True. Obviously, we can check whether a set of values is a solution to 3-SAT in time proportional to the length of the formula, so it's $\in$ NP. But right now we have no algorithm that can solve it in polynomial time. The only way we know is to list all the combinations and plug them in one by one. The time complexity of this is $O(2^n)$, which is exponential time, so 3-SAT $\not\in P$. We will also see some other NP problems soon, and we will find that 3-SAT can be reduced to all of them in polynomial time.

Putting this together, 3-SAT is an NP-complete problem.

{{<figure src="/image/PNP.png" title="An Euler diagram of P, NP, NP-complete, and NP-hard">}}


## P = NP

The P/NP problem is still unsolved in computational complexity theory, a part of theoretical computer science. It's also one of the seven Millennium Prize Problems of the Clay Mathematics Institute.

But since Stephen A. Cook and Leonid Levin brought it up in 1971, there has been no answer.

Some of the problems we just talked about are $\in$ NP, but for now $\not\in$ P. What the P=NP problem asks is: are all the problems that are $\in$ NP also $\in$ P? In other words, is the set P equal to NP?

NP-complete, which we just talked about, is really useful for this proof. As long as any one NP-complete problem is proven to be $\in$ P, we basically know that P=NP.

Unfortunately, there are a lot of NP-complete problems now, but none of them has been proven to be $\in$ P.

Next, I will introduce some NP problems and how 3-SAT is converted (reduced) to them in polynomial time.

## The CLIQUE problem

Given a graph and a number k, can you find a subgraph with exactly k nodes that is fully connected?

3-SAT can be reduced to CLIQUE. In other words, 3-SAT $\leq _{P}$ CLIQUE.

## The Independent Set problem

Given a graph and a number $k$, can you find $k$ different nodes that are not adjacent to each other?

Again, 3-SAT can be reduced to Independent Set. In other words, 3-SAT $\leq _{P}$ Independent Set.

## The Vertex Cover problem

Given a graph and a number k, can you find k different nodes that cover all the edges in the graph?

Again, 3-SAT can be reduced to Vertex Cover. In other words, 3-SAT $\leq _{P}$ Vertex Cover.
