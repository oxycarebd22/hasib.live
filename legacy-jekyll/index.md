---
layout: home
title: Home
---

# Welcome to hasib.live

I am a Cybersecurity Researcher specializing in web application and network penetration testing, vulnerability assessment, and custom security tool development.

This is my personal website where I share insights, research findings, and security-related content.

## Latest Posts

{% for post in site.posts %}
- [{{ post.title }}]({{ post.url }}) — {{ post.date | date: "%b %d, %Y" }}
{% endfor %}