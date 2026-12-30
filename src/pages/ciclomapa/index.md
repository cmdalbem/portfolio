---
projectType: 'projectHighlight'
date: "2019-06"
date2: "Now"
lastUpdated: "2026-12"
title: "CicloMapa"
minibio: "Building the biggest platform for cycling data in Brazil with open data."
description: "Brazil's biggest open platform for bike maps, built to make cycling infrastructure easier to find and use in cities across the country. We made it with two of Brazil's main urban mobility organizations, starting from OpenStreetMap's open data and making it simpler, clearer, and more approachable."
tags: ['design','front-end','product management','branding']
cover: './cover.png'
# hover: '/covers/ciclomapa.gif'
team: ["Felipe Alves (OSM Technical Advisor)", "Bernardo Serra (Product Owner)", "Leonardo Veiga (Product Owner)"]
color: '#4EA76F'
liveLink: 'https://ciclomapa.app/'
---

# Overview

Today in Brazil, we face the immense challenge of not having data on the cycling infrastructure available in our cities, which makes it very hard to paint a clear picture of our reality and measure the opportunities and impacts to society of improving urban mobility.


<video-container> 
    <iframe width="5" height="4" src="https://www.youtube.com/embed/ff86sue_7ic?si=mXvNdx5k_HW5eSLB&amp;controls=0" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
    <figcaption>
        Made with my good friends from <a href="https://kal-motion.com/">kal-motion.com</a>
    </figcaption>
</video-container>

I've teamed up with [UCB (Brazil Cyclists Union)](https://uniaodeciclistas.app/) and [ITDP (Transport and Development Policy Institute)](https://itdpbrasil.org/), two of the most relevant civil society organizations in Brazil for cycling and urban mobility. We set to design and build the first unified platform of cycling maps, encompassing the entirety of the country's cities.

   
This project leveraged the data and collaborative nature of [OpenStreetMap (OSM)](https://www.openstreetmap.org/), a huge global initiative, like a Wikipedia of maps. I’ve created an open-source web application, free and accessible from any computer or smartphone, aimed at the average citizen who doesn’t know their city’s bike paths and researchers, who now have easy access to data in an unprecedented scale.
 

# Understanding the problem 

As the main stakeholders of the project, my first activity was conducting a workshop using the Lean Canvas framework to ensure alignment on what we were going to build.

```grid|1
![](./leancanvas.jpg "The Lean Canvas was an useful tool to get alignment on the team of the main aspects of the product.")
```

We decided the main opportunities we wanted to focus on this solution were: 

<insights
    title="Main opportunities"
    items='[ 
    {
        "title": "An unified Brazilian map",
        "description": "Solving for the lack of centralized, standardized, and up-to-date bike maps of Brazilian cities. Currently cities use different tools which makes data hard to make comparisons."
    },{
        "title": "Encouraging open collaboration",
        "description": "OpenStreetMap contributors found it discouraging that there weren’t good, consumer-facing applications of its data."
    },{
        "title": "Democratizing the data",
        "description": "Although the project could benefit the average urban cyclist, our focus was on advocacy agents of low technical savviness who needed an easier access to up-to-date data."
    }]'>
</insights> 

We also found out some of our “unfair” advantages: UCB and ITDP are two of the most prominent organizations of this kind that could invest in this project and would be able to mobilize the community. Also, everyone on the team already had experience with similar projects involving web apps, interactive maps, and OSM data.




# Research

To start organizing the Information Architecture, our first step was diving into OSM documentation and manuals on cycling infrastructures. Fortunately, we had on the team a specialist on OSM who helped us abstract the technical tags into something more accessible.

I started understanding the main types of bike paths, how they appear in Brazilian cities and what place in the a "quality and safety gradient" they would be placed.

<jumbo>
    <img src="./types.png"/>
</jumbo>

## Making sense of information

Our first prototype was a spreadsheet: using it collaboratively organize the information architecture, documenting how we'd model the data filters, including labels, textual descriptions, and visual representations of data.

```grid|1
![](./layers.png)
```
  
<!-- ```grid|1
![](./types.png "The main types of bike paths and their respective location in the quality and safety gradient.")
``` -->

## Benchmarks

I did a deep dive into everything available on the market, from other map-based web apps to some PDF cycling maps from cities worldwide. At this step, we validated that our solution seemed to be innovative and unique since there didn’t seem to exist anything precisely like it. Still, we found intersections with existing solutions that gave us inspiration and new ideas on how to solve the problems. We learned that:
* Solutions based on OSM are very technical and hard to use, and none had clear instructions about the collaborative dimension and how to contribute to the mapping.
* Bike maps rarely explain their terminologies which are not very friendly to the broad public.
* When the maps present multiple typologies, these are often colored in somewhat random ways, producing a final result that is not only unappealing but, most importantly, confusing and overwhelming.
* Almost none were adapted to Mobile devices.

<jumbo caption="Benchmark research looking for similar digital tools and official bike maps from cities around the world.">
    <img src="./bench.png"/>
</jumbo>

## Prioritization

From these insights I facilitated workshops for brainstorming and prioritizing the main features we wanted to build. One of the frameworks we used to prioritize features in the beginning was the classic Effort/Complexity Matrix. I facilitated workshops with the team to fill the matrix, choose was features we'd build and their order.
 
```grid|1
![](./roadmap.jpeg "An Effort/Complexity Matrix used to define the features we'd build and their order.")
```



# Prototyping

## Low-fidelity 

I started with a [low-fidelity Figma prototype](https://www.figma.com/proto/QjH5j2kdQnN1iUZCYxjNsDwt/CicloMapa?node-id=363%3A113&viewport=-3270%2C2793%2C0.45554399490356445&scaling=scale-down-width) to validate the main features and visual hierarchy without putting on the table discussions on visuals yet. Although it looks very different from the final version, the overall experience didn’t change much! We validated this prototype with potential users we started gathering on a small mapping enthusiasts community on Telegram.

<!-- ```grid|1
![](./references.png)
``` -->

<!-- <video-container> 
    <video autoPlay controls loop width="100%" type="video/mp4">
        <source src="./prototype.mp4" type="video/mp4">
    </video> 
</video-container> -->

```grid|1
![](./prototype.gif "The first prototype I designed. It was important to align the basic concepts and mechanics with the team before developing the visual style or getting my hands dirty with the code.")
```

With the references in mind and the well-defined typologies, I started sketching different ways to lay out these features on the screen. The concept always was to have the map as the main thing. Second, came the current city in focus, and third, the complementary UI elements to control the map, such as typology filters, address search field, “about” link, and the small but essential data download button.



## Prototyping with code

At this point I was iterating on the prototype and validating with the community. However quickly I realized that such a complex interactive product, with all its interactions and microinteractions would be hard to validate solely on Figma prototypes. So, as soon as we had the basic features and mechanics set, I started moving to code.



# Implementation

As the only developer on the team, it’s always a challenge to separate the engineering and design mindsets in the process. I forced myself to always ideate concepts on Figma first, validating with the peers and creating cards on our Trello board to document the task and prioritize it for development.

## Iterating the architecture

The overall system architecture passed by many iterations. I started with straightforward ones to test concepts concerning the [OSM Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API). I slowly added more complexity to mitigate the problems we saw, getting feedback from the stakeholders and our user community and always aiming to improve the user experience.

<jumbo caption="A simplified view of how the webapp is composed by 3 layers: the Mapbox interactive base map, the OSM data and the UI for controls and metrics. ">
    <img src="./tech.png"/>   
</jumbo>

## Exploring new technology

To build the UI, I chose [Ant Design](https://ant.design/), a high-quality open React library with excellent documentation. I did all the styling with [TailwindCSS](https://tailwindcss.com/), a fantastic CSS framework, to customize the Ant components to our visual identity and create layouts.

For this project, I also wanted to try [Mapbox](https://www.mapbox.com/), an open map library built on top of OpenStreetMap. It offered much more flexibility and more advanced features compared with the Google Maps SDK I was used to. In addition, it was a pleasure using [Mapbox Studio](https://www.mapbox.com/mapbox-studio), their interactive map customization tool that enabled me lots of controls to be creative in designing our base map.
 
Beyond just customizing color palettes, the editor allows us to add new data layers, filter what we want to show, how, at what zoom level, and much more. When designing the points of interest layer, I created 2 hierarchy levels based on what are more "complex" data points.

```grid|1 
![](./pois.png)
``` 




# Visual identity 

## Principles
With a very functional first version of the system up and running ahead of schedule I found myself with some extra time to _make it pop_. Based on all the process up to now I've devised some brand principles to start thinking on some visual directions:
* **Serious** instead of playful, since we're dealing with important data that can impact how our cities and built. But we're not formal or academic, we want to be relatable, so we can speak to the masses.
* **Assertive** and **trustworthy**: we're experienced specialists on cycling and technology.
* **Collaborative**, **communal** and **educative**, since it's based on OpenStreetMap.

<!-- The main colors are dark because it gives a "data dashboard" vibe. It also resembles the aerial look of a cityscape at night, with the bike paths lighten up as if they were neon lights, which is pretty cool. The color palette is made of steps in a gradient from green to red representing the safety and "goodness" of the different typologies. These were optimized to the best visibility possible on both the dark map as well as available variation of a satellite map. -->

## Inspiration

The brand language draws inspiration from the night view of a city through an airplane window: the streets are glowing with vibrant colors like neon strips. The dark theme helps the data pop, while giving a sentiment of a technical tool.

## Designing the map

With the typography and basic palette set, I started customizing the Mapbox base map and the Ant Design components to match the style. Mapbox Studio is a formidable tool with very advanced features for customizing the interactive map that'd be used as the base layer, going way beyond colors and line widths to advanced data filters.

<jumbo>
    <img src="./finalsp.png"/>
</jumbo>

 
# Features highlights

## Interactive map with educational filters

Most of the time people will spend in CicloMapa exploring the map, so every small detail was painstakingly refined: from how we style each geographical feature, how things appear on different zoom levels, hovers, animations, etc.

<video-container> 
    <video autoPlay controls loop width="100%" type="video/mp4">
        <source src="./ciclomapa.mp4" type="video/mp4">
    </video> 
</video-container> 
 
The legend doubles as filters, with tooltips that help educate the user about what each cycling infrastructure type is.

<video-container> 
    <video autoPlay controls loop width="100%" type="video/mp4">
        <source src="./tooltips.mp4" type="video/mp4">
    </video> 
</video-container>
 
<!-- ## Custom tooltips 

The bike paths have a special, colorful tooltip. On the bottom, buttons invite the user to quickly edit that data in the OSM official website, or to leave a comment inside CicloMapa.
 
```grid|1
![](./tooltip1.png)
```

```grid|1
![](./tooltips.png)
```

## Points of interest
 
Tooltips for points of interest have more details, which were curated from the several metadata present in the OSM nodes. We made a big effort of understanding which were more important for the common user, as well as translating the technical names.

```grid|2
![](./tooltip2.png) 
![](./tooltip3.png) 
``` -->

<jumbo caption="Final version of the UI and map style.">
    <img src="./finalrj.png"/> 
</jumbo>

## Routing

One of the most recent features built is routing. I wanted it to do something no other routing app does: relentlessly prioritizing protected cycling infrastructure while being transparent about it. After experimenting several 3rd-party routing services and tweaking all the parameters I could, I ended up with my own BRouter server which is based on OSM and gave me full control on the algorithm parameters while also allowing me to expose more route customization controls to the user.

<video-container> 
    <video autoPlay controls loop width="100%" type="video/mp4">
        <source src="./routing.mp4" type="video/mp4">
    </video> 
</video-container>

# Marketing assets

This project required designing lots of assets for social media posts and the recently created PlayStore listing. Although outside my comfort zone, it was fun being able to hone my skills with graphic design which I rarely have the opportunity to do inside the companies I've worked.

<jumbo caption="Final version of the UI and map style.">
    <img src="./arts.png"/> 
</jumbo>


 
# Results

Since its launch, CicloMapa has become Brazil's leading platform for bike maps, even without any money spent on advertising it.

We're glad with the organic coverage from different media channels. One of ITDP's webinars that presented CicloMapa even got highlighted on [Hacker News's](https://news.ycombinator.com/item?id=30791874) front page!

<coverage-logos
    items='[
        {
            "name": "Hacker News",
            "src": "./logo_hackernews.png",
            "href": "https://news.ycombinator.com/item?id=30791874"
        },
        {
            "name": "ArchDaily",
            "src": "./logo_archdaily.png",
            "href": "https://www.archdaily.com.br/br/933497/ciclomapa-um-mapa-colaborativo-da-infraestrutura-cicloviaria-das-cidades-brasileiras"
        },
        {
            "name": "G1",
            "src": "./logo_g1.png",
            "href": "https://g1.globo.com/ce/ceara/noticia/2019/10/28/ciclovias-estao-proximas-de-48percent-da-populacao-de-fortaleza-aponta-levantamento.ghtml"
        },
        {
            "name": "Estadão",
            "src": "./logo_estadao.png",
            "href": "https://summitmobilidade.estadao.com.br/guia-do-transporte-urbano/mapa-colaborativo-mostra-os-melhores-itinerarios-para-pedalar/"
        },
        {
            "name": "Mobilize",
            "src": "./logo_mobilize.png",
            "href": "https://www.mobilize.org.br/noticias/11986/um-mapa-com-quase-todas-as-ciclovias-do-brasil.html"
        },
        {
            "name": "Terra",
            "src": "./logo_terra.png",
            "href": "https://www.terra.com.br/noticias/dino/como-utilizar-mapas-para-encontrar-ciclovias,21c16a469b7ceea557f11af11d029133qebandzl.html"
        }
    ]'>
</coverage-logos>

CicloMapa also presented at important conferences such as [FOSS4G (Free and Open Source for Geospatial Conference)](https://callforpapers.2021.foss4g.org/foss4g2021/talk/TDTR7F/), [Velocity 2018](https://ecf.com/projects/velo-city/velo-city-2018-rio-de-janeiro), [FMB 10 (Forum Mundial de la Bicicleta)](https://www.youtube.com/watch?v=if5O6F-xC7I) and [Bicicultura 2025](https://uniaodeciclistas.org.br/geral/ucb-no-bicicultura-2025/).

<results-banner
    data='{
        "cities viewed": "1051",
        "avg users / month": "1,700",
        "total pageviews": "940,000",
        "avg user rating": "4.4/5"
    }'>
</results-banner>

This success guaranteed yearly budget updates from the client, which always gave us lots of freedom to design and build the platform's next steps. Proof of this trust is that in 2022, instead of jumping into building all feature requests we received throughout the years, we instead ran a major Product Discovery research that revealed big new opportunities for the platform. This project might become a new case study here on my website at some point :)


# See more
 
<links-list
    items='[ 
        {
            "label": "CicloMapa.app",
            "url": "https://ciclomapa.app/"
        },
        {
            "label": "GitHub",
            "url": "https://github.com/cmdalbem/ciclomapa"
        },
        {
            "label": "Presentation video @ FOSS4G, 2021 [En]",
            "url": "https://ciclomapa.app/"
        },
        {
            "label": "Educational website [Pt]",
            "url": "https://uniaodeciclistas.app/atuacao/ciclomapa/"
        },
        {
            "label": "Launch webinar video, 2019 [Pt]",
            "url": "https://www.youtube.com/watch?v=IrPPbCnKPsI"
        }
    ]'>
</links-list> 
