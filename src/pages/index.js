import React from 'react'
import { graphql, Link } from 'gatsby'
import { GatsbyImage, getImage, StaticImage } from 'gatsby-plugin-image'

import revolutAtmCover from './revolut-atm/cover.png'
import additionalCardsCover from './additional-cards/cover.png'
import shuffleCover from './shuffle/cover.png'
import vtexDesignSystemCover from './vtex-design-system/cover.png'
import ciclomapaCover from './ciclomapa/cover.png'
import photographyCover from './photography/cover.png'
import bananaPancakesCover from '../images/banana-pancakes.jpg'

import Reveal from 'react-reveal/Reveal';
import Fade from 'react-reveal/Fade';

import { isMobile } from 'react-device-detect';

import Layout from '../components/Layout'
import { DesktopView, MobileView } from '../components/device'
 
import Speaking from '../components/Speaking'
// import Reading from '../components/Reading'
import Experience from '../components/Experience'
import Links from '../components/Links'
import HomeSection from '../components/HomeSection'
import Projects from '../components/Projects'

import LorenzSketchLoader from '../components/LorenzSketchLoader'

import { sortPosts } from '../components/utils.js'

function AnimatedHeader(props) {
  const {rows, typography} = props;
  
  return (
    <>
      {
        rows.map((r,i) =>
          <div className="overflow-hidden" key={i}>
            <Fade bottom cascade={!isMobile} duration={1200} delay={400*i}>
              <h1 className={typography} style={{opacity: 0}}>
                { r }
              </h1>
            </Fade>
          </div>
        )
      }
    </>
  );
}

class IndexPage extends React.Component {
  bioCursorTagRef = React.createRef()

  showBioCursorTag = (event) => {
    if (isMobile) return;
    const tag = this.bioCursorTagRef.current;
    if (!tag) return;
    tag.textContent = event.currentTarget.getAttribute('data-title');
    tag.style.backgroundColor = event.currentTarget.getAttribute('data-color');
    tag.style.opacity = '1';
    this.moveBioCursorTag(event);
  }

  moveBioCursorTag = (event) => {
    const tag = this.bioCursorTagRef.current;
    if (!tag || tag.style.opacity !== '1') return;
    tag.style.transform = `translate(${event.clientX + 16}px, ${event.clientY + 18}px)`;
  }

  hideBioCursorTag = () => {
    const tag = this.bioCursorTagRef.current;
    if (!tag) return;
    tag.style.opacity = '0';
  }

  render() {
    let posts = sortPosts(this.props.data.allMarkdownRemark.edges);
    posts = posts.filter(p => !p.node.frontmatter.isHidden);
  
    const filterPostsByType = (type) => posts.filter(i => i.node.frontmatter.projectType === type);
    const projectsHighlights = filterPostsByType('projectHighlight');
    const projects = filterPostsByType('project');
    const personalHighlights = filterPostsByType('personalHighlight');
    const personal = filterPostsByType('personal');

    const titleTypography = 'f1-ns f2 fw4 dark-gray tracked-tight ma0';

    let isDarkMode = false;
    if (typeof window !== "undefined" && typeof document !== "undefined") {
      isDarkMode = document.body.classList.contains("dark");
    }

    return (
      <Layout location={this.props.location}>
        <DesktopView>
          <LorenzSketchLoader />
        </DesktopView>

        <MobileView>
          <video autoPlay loop muted playsInline style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              zIndex: -1,
              filter: isDarkMode ? "brightness(1.05) saturate(0.8)" : ''
            }}
          >
            <source src={isDarkMode ? "/lorenz_dark.mp4" : "/lorenz_light.mp4"} type="video/mp4" />
          </video>
        </MobileView>
        
        <div className="layoutMaxWidth center">
          <section className="flex flex-row-ns flex-column ">
            {/* <div className="w-40-ns"> */}
            <div className="relative vh-75 w-100">  
              {/* <MobileView>
                <GatsbyImage
                  style={{position: 'absolute'}}
                  className="profilePicture top-0-ns right-0-ns h-100-ns h-75 mt5-ns mt6 w-100 w-40-ns"
                  image={getImage(this.props.data.file)}
                  alt="Back of a man walking through a hiking path with silhouettes of mountains in the background. I like mountains because they offer great insights about life in general. Like: we're never quite sure of how tall are the mountains just over the ones that are nearest to us, all we have to do is keep climbing and taking care of our own pair of legs."
                />
              </MobileView> */}

              <div className="absolute top-0 mt7-ns mt2 w-100">
                {
                  isMobile ?
                    <h1 className={titleTypography}>
                      Trained in code & self-taught in design, for 10 years building impactful 
                        digital products for work and for love.
                    </h1>
                  : <AnimatedHeader
                      typography={titleTypography} 
                      rows={[
                        'Trained in code & self-taught in',
                        'design, for 10 years building impactful', 
                        'digital products for work and for love.'
                  ]}/> 
                }
                 
                 {/* Console log overlay placeholder */}
                 <div id="consoleLogOverlayContainer" className="source-code-pro">
                    <div id="consoleLogOverlayPlaceholder">
                    </div>
                  </div>
                </div>
            </div> 
          </section>

          {/* <HomeSection title="About" fullScreen>
              <AnimatedHeader
                  typography="f2-ns f3 lh-copy fw4 dark-gray mv0"
                  rows={[
                    'With the projects I delivered, I impacted the lives of',
                    'millions of people by simplifying their financial lives,', 
                    'streamlining award-winning customer support,',
                    'scaling some of Brazil\'s largest online stores, and',
                    'promoting active urban mobility that makes our cities',
                    'more livable and sustainable.'
              ]}/> 
              <AnimatedHeader
                  typography="f2-ns f3 lh-copy fw4 dark-gray mv0"
                  rows={[
                    'I\'m passionate about solving complex problems by',
                    'designing and coding elegant, sustainable, strategic, and user-', 
                    'centric solutions across interfaces, products,',
                    'systems, and platforms. I\'m also a builder, eager to roll',
                    'up my sleeves to bring ideas to life.',
              ]}/> 
          </HomeSection> */}


          <HomeSection title="About me" fullScreen> 
            <div className="f2-ns f4 lh-copy fw4 dark-gray measure">
              <Reveal effect="slideUp" duration={2000} big>
                  <p>
                    With the products I shipped, I impacted the lives of millions of people by{' '}
                    <Link to="/revolut-atm/" className="bio-project-link link" style={{ '--bio-project-color': '#5A5EE9' }} data-title="Revolut's ATMs" data-color="#5A5EE9" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <img src={revolutAtmCover} alt="" />
                        &nbsp;rethinking
                      </span>
                      {' '} the UX of ATMs
                    </Link>
                    ,{' '}
                    <Link to="/additional-cards/" className="bio-project-link link" style={{ '--bio-project-color': '#820ad1' }} data-title="Nubank's Additional Cards" data-color="#820ad1" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <img src={additionalCardsCover} alt="" />
                        &nbsp;simplifying
                      </span>
                      {' '}their financial lives
                    </Link>
                    ,{' '}
                    <Link to="/shuffle/" className="bio-project-link link" style={{ '--bio-project-color': '#820ad1' }} data-title="Nubank's Customer Support Platform" data-color="#820ad1" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <img src={shuffleCover} alt="" />
                        &nbsp;making
                      </span>
                      {' '}customer support faster and more humane
                    </Link>
                    ,{' '}
                    <Link to="/vtex-design-system/" className="bio-project-link link" style={{ '--bio-project-color': '#f71b62' }} data-title="VTEX Design System" data-color="#f71b62" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <img src={vtexDesignSystemCover} alt="" />
                        &nbsp;scaling
                      </span>
                      {' '}e-commerces 
                    </Link>
                    , and{' '}
                    <Link to="/ciclomapa/" className="bio-project-link link" style={{ '--bio-project-color': '#4EA76F' }} data-title="CicloMapa" data-color="#4EA76F" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <img src={ciclomapaCover} alt="" />
                        &nbsp;fostering
                      </span>
                      {' '}urban cycling
                    </Link>.
                  </p>
              </Reveal>
              <div ref={this.bioCursorTagRef} className="bio-cursor-tag" aria-hidden="true" />
              <Reveal effect="slideUp" duration={2000} big>
                  <p>
                    In my free time, other than building stuff, I like{' '}
                    <Link to="/photography/" className="bio-project-link link" style={{ '--bio-project-color': '#C46B45' }} data-title="Photography" data-color="#C46B45" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <img src={photographyCover} alt="" />
                        &nbsp;taking
                      </span>
                      {' '}pictures
                    </Link>
                    , playing 🎹 music, and enjoying ☕ specialty coffee with {' '}
                    <a
                      className="bio-project-link link"
                      style={{ '--bio-project-color': '#C4843A' }}
                      data-title="Banana pancakes"
                      data-color="#C4843A"
                      href="https://photos.app.goo.gl/XvKqB3ZJCBAsBUbs8"
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={this.showBioCursorTag}
                      onMouseMove={this.moveBioCursorTag}
                      onMouseLeave={this.hideBioCursorTag}
                    >
                      <span className="bio-project-keep">
                        <img src={bananaPancakesCover} alt="" />
                        &nbsp;banana
                      </span>
                      {' '}pancakes
                    </a>.
                  </p>
              </Reveal>
            </div>
          </HomeSection>
          

          <HomeSection title="Projects" fullScreen
            description="The stories behind some of the work I've done for businesses and other clients.">
            <Projects posts={projectsHighlights}/> 
            <Projects mini miniColumns={2} posts={projects} />
          </HomeSection>

          <HomeSection title="Sideprojects" fullScreen
            description="Things I built to help solve people's problems, learn something new, or just for fun.">
            <Projects posts={personalHighlights} />
            <Projects mini miniColumns={3} posts={personal} />
          </HomeSection> 

          {/* <HomeSection title="Experience">
            <Experience />
          </HomeSection> */}

          <Reveal effect="slideUp" duration={2000} big>
            <StaticImage
              src="../images/speaking.png"
              alt=""
              placeholder="blurred"
              layout="constrained"
              width={1280}
              className="w-100"
            />
          </Reveal>
           
          <HomeSection 
            title="Speaking"
            // description="I try to engage with the community as much as possible, always learning from others and sometimes trying to share some ideas too."
          > 
            <Speaking />
          </HomeSection>

          {/* <HomeSection 
            title="Reading"
            description={(
              <span> 
                Reading good books is like always having good companies and being mentored by the best. This is what I'm currently reading, according to 
                <a
                  className="pretty-link ml1"
                  href="https://www.goodreads.com/cmdalbem"
                  target="_blank"
                  rel="noopener noreferrer">
                  Goodreads
                </a>.
              </span>
            )}
          >
            <Reading bookNodes={bookNodes} />
          </HomeSection> */}

          <HomeSection
            title="Links"
            // description="Other places on the web where you can find me."
          >
            <Links />
            {/* <section style={{ height: 496, boxShadow: "rgba(142, 151, 158, 0.15) 0px 4px 19px 0px", borderRadius: 16, overflow: "hidden", width: "100%", maxWidth: 650 }} > <iframe src="https://adplist.org/widgets/booking?src=cristiano-dalbem" title="" width="100%" height="100%" loading="lazy" style={{ border: 0 }} /> </section> */}
          </HomeSection>
        </div>
      </Layout>
    );
  } 
}

export default IndexPage;

export const pageQuery = graphql`
         query {
           file(relativePath: {regex: "\/.*selfie.png\/"}) {
            childImageSharp {
              gatsbyImageData(placeholder: BLURRED, layout: CONSTRAINED)
            }
          },
           allMarkdownRemark(sort: { fields: [frontmatter___date], order: DESC }) {
             edges {
               node {
                 excerpt
                 fields {
                   slug
                 }
                 frontmatter {
                   date
                   date2
                   title
                   description
                   minibio
                   projectType
                   isPasswordProtected
                   isHidden
                   tags
                   color
                   cover { 
                      childImageSharp {
                        gatsbyImageData(
                          width: 2280
                          placeholder: BLURRED
                          layout: CONSTRAINED
                        )
                      }
                    }
                 }
               }
             }
           }
         }
       `