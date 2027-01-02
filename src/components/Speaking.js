import React from 'react'
import { StaticImage } from 'gatsby-plugin-image'

import Reveal from 'react-reveal/Reveal';

const Speaking = () => (
  <div className="speaking">
    <div className="speaking__photo">
      <Reveal effect="slideUp">
        <StaticImage
          src="../pages/bike-de-boa/ila.jpg"
          alt="Montage of Cristiano and a co-presenter on stage at Interaction Latin America 2018, with a Bike de Boa map on the big screen above a full audience."
          placeholder="blurred"
          layout="constrained"
          width={2340}
          sizes="(min-width: 60em) min(94vw, 1170px), 100vw"
          objectPosition="63% 50%"
        />
      </Reveal>
    </div>

    <div className="speaking__talks">
    <Reveal effect="slideUp">
      <Talk
        title='Tales of an Audiophile'
        context="Ashby Lightning Talks"
        date={2025}
        link="https://docs.google.com/presentation/d/1sXL_lh8uFIWNMBCuyAWfuaOJ_qYDJVK6WUs4fhUEOvs/edit?usp=sharing"
        linkLabel="slides"
        language="english"
      />

      <Talk
        title='"Design" in "real" "life"'
        context="SICREDI Design Pass"
        date={2024}
        link="https://docs.google.com/presentation/d/e/2PACX-1vSFcfUuDr93Z5t7GpPStu7J5zhAi5TT54QWIiW0LWeRhAx9k5I3BmnslXB0JFkHz0vPUST9ljcxzN0a/pub?start=false&loop=false&delayms=10000&slide=id.p"
        linkLabel="slides"
        language="portuguese"
      />
      
      <Talk
        title="Meu Corre App official launch presentation"
        context="Online live event"
        date={2024}
        link="https://www.youtube.com/live/H0o19wM4AyU?si=7n2MAUWKTGi-7LY2&t=4501"
        linkLabel="video"
        language="portuguese"
      />
      
      <Talk
        title="Workshop: Better Data for Better Bicycle Lanes"
        context="ITDP webinar"
        date={2023}
        link="https://youtu.be/lChW-QSTwq0?t=361"
        linkLabel="video"
        language="english"
      />

      <Talk
        title="CicloMapa: a web platform to democratize access to bike maps with OpenStreetMap."
        context="Free and Open Source Software for Geospatial (FOSS4G)"
        date={2021}
        link="https://docs.google.com/presentation/d/1eODEkmsWUezqNhqL5UqS1Vcc6yH9XXGnZ1N--ejfxfQ/edit?usp=sharing"
        linkLabel="slides"
        language="english"
      />

      <Talk
        title="Prototypes (or: A Presentation About Prototypes Made As A Prototype)."
        context="Laboratory of Creative Practices in Software - UFRGS"
        date={2020}
        link="https://www.figma.com/proto/wzuas1ACN5n2t9lVyPtnj8/Apresenta%C3%A7%C3%A3o-Prot%C3%B3tipos?node-id=1%3A89&scaling=min-zoom"
        linkLabel="slides"
        language="portuguese"
      />

      <Talk
        title="The 3 Pillars for Scaling Design at VTEX"
        context="Design at Scale Meetup - Rio de Janeiro & Recife"
        date={2019}
        link="https://www.youtube.com/watch?v=43S4BThGopU"
        linkLabel="video"
        language="portuguese"
      />

      <Talk
        title="Generating insights from data in complex B2B products"
        context="TheDevelopersConference (Product Management). São Paulo + Recife"
        date={2019}
        link="https://docs.google.com/presentation/d/1xDkUiYvJFdY7QShe36kS9pauHzZJhRYnTLz0LNtZ2EY/edit?usp=sharing"
        linkLabel="slides"
        language="portuguese"
      />

      <Talk
        title="A new experience to create and manage promotions on VTEX"
        context="VTEX Day - São Paulo"
        date={2019}
        link="https://docs.google.com/presentation/d/1eXlEMlTrrYifJIOIWkdEAiz_Pxo0iHnuXr_NhLsjQto/edit?usp=sharing"
        linkLabel="slides"
        language="portuguese"
      />

      <Talk
        title="The UX of Urban Mobility - Better Cities to Ride and Live"
        context="Interaction Latin America - Rio de Janeiro"
        date={2018}
        link="https://docs.google.com/presentation/d/1wYfnc6qrscQ26ndJRMlrk82xW-tqHEZpuK_kVjXSofs/edit?usp=sharing"
        linkLabel="slides"
        language="portuguese"
      />

      {/* <Talk
        title="Rage, rage against the dying of the Design System - Morte e vida de um sistema para empoderar um ecossistema."
        context="Interaction Latin America"
        date={2018}
        link="https://drive.google.com/open?id=10VxokY3c1onxm67WUD_flPh5tlxyydBy"
      /> */}

      <Talk
        title='Is it possible to park the bike "de boa"?'
        context="Bicicultura - Rio de Janeiro"
        date={2018}
        link="https://docs.google.com/presentation/d/1JJvtK1kPmfCg-g06vtmPoQNBgT9BdHZQCGxbXaqZAm8/edit#slide=id.p"
        linkLabel="slides"
        language="portuguese"
      />

      {/* <Talk
        title="Podcasts"
        context="Isobar Lightning Talks - Porto Alegre"
        date={2017}
        link="https://docs.google.com/presentation/d/1hzKk7USBEVX9m8HlrZD5rRb8sp-VXWFYuyebHe5kzJ8/edit?usp=sharing"
      /> */}

      <Talk
        title="Open Media Sprint"
        context="Fórum Internacional Software Livre - Porto Alegre"
        date={2016}
        link="https://musica-libre.org/sprint_multimedia_2016_1"
        linkLabel="website"
        language="portuguese"
      />

      <Talk
        title="The first PWA web app for cyclists"
        context="Google IO Extended - Porto Alegre"
        date={2015}
        link="https://docs.google.com/presentation/d/18DyziybC2Benf43OMAd5T7611QULd9oWA1L60rzvrsM/edit#slide=id.p"
        linkLabel="slides"
        language="portuguese"
      />

      <Talk
        title="React in the Real World - Reports from the world's largest car rental website"
        context="React Meetup - Porto Alegre"
        date={2014}
        link="https://docs.google.com/presentation/d/1RnbQ5beTuvtUFzk6KX3kJXrF25i2WN-ZMcXbhlelktw/edit#slide=id.p"
        linkLabel="slides"
        language="portuguese"
      />

      {/* <Talk
        title="Slow TV"
        context="Isobar Lightning Talks"
        date={2016}
        link="https://www.youtube.com/playlist?list=PLEQfAlS3xFFXkBT0lAzsiHvX1OKuH1qv5"
      />

      <Talk
        title="Fallacies"
        context="Isobar Lightning Talks"
        date={2016}
        link="https://docs.google.com/presentation/d/1989zLiju0njGpa4oTJz3J80kEIODHYTTTfmP6UYX35M/edit#slide=id.p"
      /> */}

      {/* <Talk
        title="O que aprendi com as Artes Marciais"
        context="Desconferência UFRGS - Porto Alegre"
        date={2013}
        link="https://docs.google.com/presentation/d/1djDV4rN1B3gyP-ODDjxwNMGlvgfExUyxe47l8n7tI_w/edit#slide=id.p"
      /> */}
    </Reveal>
    </div>
  </div>
)

class Talk extends React.Component {
  state = {
    hover: false
  }

  render() {
    const { title, context, link, linkLabel, language, date } = this.props;
    const languageCodes = {
      portuguese: "(Português)",
      english: "(English)"
    };
    const verbs = {
      slides: 'View',
      video: 'Watch',
      website: 'Visit'
    };
    const iconWrapStyle = { display: 'inline-flex', alignItems: 'center', marginRight: '4px', flexShrink: 0, lineHeight: 0 };
    const iconSvgStyle = { display: 'block', transform: 'translateY(-0.06em)' };
    const actionIcons = {
      slides: (
        <span style={iconWrapStyle}>
          <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={iconSvgStyle}>
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
        </span>
      ),
      video: (
        <span style={iconWrapStyle}>
          <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={iconSvgStyle}>
            <polygon points="23 7 16 12 23 17 23 7"/>
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
          </svg>
        </span>
      ),
      website: (
        <span style={iconWrapStyle}>
          <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={iconSvgStyle}>
            <circle cx="12" cy="12" r="10"/>
            <line x1="2" y1="12" x2="22" y2="12"/>
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
          </svg>
        </span>
      )
    };

    return (
      <a
        className={`link dark-gray db pv4-ns pv3 h4-ns relative lh-copy bb b--light-gray flex justify-between ${this.state.hover ? '' : ''}`}
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => this.setState({hover: true})}
        onMouseLeave={() => this.setState({hover: false})}
      >
        <div className="w-100">
          <div className="f5 lh-title mb2">
            {title}
          </div>
          
          <div className="f6 overflow-hidden h2-ns relative">
            <span className="absolute-ns silver"
              style={{
                transform: this.state.hover ? 'translateY(-150%)' : 'translateY(0)',
                transition: "transform 200ms"}
              }>
                {date} • {context}
            </span>
            <span
              className="absolute orange"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                transform: this.state.hover ? 'translateY(0)' : 'translateY(+150%)',
                transition: 'transform 200ms'
              }}
            >
              {actionIcons[linkLabel]} {verbs[linkLabel]} {linkLabel} {languageCodes[language]}
            </span>
          </div> 
          
          {/* <div className="f6 silver">
            {date}
          </div> */}
          
          {/* <div className="mv2">
            <a className="pretty-link" href={link}>
            Slides
            </a>
          </div> */}
        </div>

        {/* <div className={`mt1 absolute bottom-0 right-0 bg-white ${this.state.hover ? 'o-100' : 'o-0'}`}>
          {languageCodes[language]} {verbs[linkLabel]} {linkLabel} ↗
        </div> */}
      </a>
    )
  }
}

export default Speaking