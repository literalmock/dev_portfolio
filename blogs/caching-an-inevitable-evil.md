---
title: Caching, an inevitable evil
description: Why the internet would be a lot slower without caching, what cache hits and misses are, and the trade-offs that come with them.
date: 2026-12-30
---

So you have been landing to a shitty random-ass blog which will kick your ugly mind learn how things on internet have lower response and latency when you do a random search on google or search someones tweet on X.
Have you ever wondered that companies like google despite of serving billions of traffic instantly reflect back the data to the user without not having much latency and load time how does that happen? It uses Distributed caching system.

> It's basically a faster storage layer which temporarily stores the data so future requests can retrieve results faster than going to the original source(db usually) | result in reduced backend load, latency and improved overall scalability.

let me give you more practical cases where you will feel like caching is necessity without this the internet would have been a lot slower. Now, suppose you took a search on weather of delhi on google then google will not directly pass your request to main server or call the underlying weather infrastructure code. it will basically check for the distributed cache systems if they have related data or not. If it's already saved in memory or not and based on ***cache hit*** or ***cache miss*** they will process the request. 

- **Cache Hit:** If the required data is found in the cache, it can be returned quickly without going all the way to the underlying data source.
- **Cache Miss:** If the data isn't available in the cache, the application fetches it from the underlying source, returns the result to the user, and may store the result in the cache for future requests.

And this is how it works broadly Now there are lots of processes and things which happens under the hood let's address them.

Trade-Offs:
let's get them in short
so basically it would be between 
- **Latency** vs **Consistency** 
- **Complexity** vs **Latency**

basically, getting data slow but accurate or getting data is faster but inconsistent if main source data changed then cache serves old data and complexity is basically implementing this distributed cache systems which require lot of **code and architectural complexity** than simply fetching from db. We'll see how we tackle these later.

## Types of Caching

- Network Based Caching
- Hardware Based Caching
- Software Based Caching

Now, ofc We will discuss in depth about all of three but just lemme tell you that here the Software based caching is not completely done own its own it required some level of dependency on hardware based caching we will see this later how.

So, Let's deep dive into the Network based caching which consists of CDN(Content delievery Network) and DNS(Direct Name Servers).

1. Network Based Caching
