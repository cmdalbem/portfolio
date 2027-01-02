import React from 'react'
import { graphql, Link } from 'gatsby'
import { GatsbyImage, getImage, StaticImage } from 'gatsby-plugin-image'

import Reveal from 'react-reveal/Reveal';
import Fade from 'react-reveal/Fade';

import { isMobile } from 'react-device-detect';

import Layout from '../components/Layout'
import { DesktopView, MobileView } from '../components/device'
import BioThumbnail from '../components/BioThumbnail'
 
import Speaking from '../components/Speaking'
// import Reading from '../components/Reading'
import Experience from '../components/Experience'
import Links from '../components/Links'
import HomeSection from '../components/HomeSection'
import Projects from '../components/Projects'

import LorenzSketchLoader from '../components/LorenzSketchLoader'

import { sortPosts } from '../components/utils.js'

const BIO_MARKER_STROKES = [
  {
    seed: 2,
    paths: [
      { opacity: 0.28, d: 'M8,28 L40,26 L120,25 L220,26 L320,25 L388,28 L392,48 L384,58 L300,59 L180,58 L60,59 L14,56 L6,44 Z' },
      { opacity: 0.22, d: 'M18,40 L70,38 L160,39 L260,38 L360,40 L382,46 L378,62 L300,64 L180,63 L70,64 L22,60 L14,50 Z' },
    ],
  },
  {
    seed: 4,
    paths: [
      { opacity: 0.26, d: 'M10,18 L80,16 L180,17 L280,16 L380,18 L390,26 L384,34 L280,35 L160,34 L40,35 L12,32 L6,24 Z' },
      { opacity: 0.24, d: 'M6,32 L70,30 L170,31 L270,30 L370,32 L392,38 L386,48 L270,49 L150,48 L30,49 L8,46 L4,38 Z' },
      { opacity: 0.22, d: 'M14,46 L90,44 L190,45 L290,44 L376,46 L386,54 L378,64 L280,65 L160,64 L40,65 L16,60 L10,52 Z' },
    ],
  },
  {
    seed: 6,
    paths: [
      { opacity: 0.26, d: 'M8,30 L60,28 L180,29 L300,28 L388,31 L392,54 L380,64 L260,65 L120,64 L20,62 L6,50 Z' },
      { opacity: 0.20, d: 'M20,52 L90,44 L180,36 L270,28 L350,22 L386,20 L392,30 L360,36 L270,44 L180,52 L90,60 L28,66 L16,60 Z' },
    ],
  },
  {
    seed: 3,
    paths: [
      { opacity: 0.28, d: 'M6,36 L70,32 L160,28 L250,24 L340,20 L390,18 L394,40 L388,56 L330,58 L240,60 L140,62 L50,64 L12,60 L4,46 Z' },
      { opacity: 0.18, d: 'M22,46 L100,42 L190,38 L280,34 L360,30 L384,28 L388,42 L350,46 L260,50 L170,54 L80,58 L28,60 L16,52 Z' },
    ],
  },
  {
    seed: 8,
    paths: [
      { opacity: 0.28, d: 'M6,18 L70,20 L160,24 L250,28 L340,32 L392,34 L394,54 L386,64 L320,62 L230,58 L140,54 L50,50 L12,48 L4,32 Z' },
      { opacity: 0.18, d: 'M28,28 L110,31 L200,35 L290,39 L360,42 L378,48 L368,58 L290,55 L200,51 L110,47 L36,44 L22,36 Z' },
    ],
  },
  {
    seed: 5,
    paths: [
      { opacity: 0.24, d: 'M12,14 L90,12 L200,13 L310,12 L384,15 L390,22 L382,28 L300,27 L180,28 L60,27 L16,26 L8,20 Z' },
      { opacity: 0.26, d: 'M6,26 L50,24 L160,25 L280,24 L388,27 L394,48 L384,62 L270,63 L140,62 L30,63 L8,54 L4,38 Z' },
      { opacity: 0.18, d: 'M28,56 L110,54 L220,55 L330,54 L376,57 L380,66 L340,68 L220,67 L100,68 L34,66 L24,60 Z' },
    ],
  },
  {
    seed: 7,
    paths: [
      { opacity: 0.24, d: 'M8,26 L70,24 L180,25 L300,24 L388,27 L392,52 L380,62 L260,63 L120,62 L18,60 L6,46 Z' },
      { opacity: 0.20, d: 'M14,22 L80,28 L170,36 L260,44 L340,52 L386,56 L390,66 L340,62 L250,54 L160,46 L70,38 L18,32 L8,26 Z' },
      { opacity: 0.14, d: 'M40,48 L120,46 L220,47 L320,46 L370,49 L374,58 L320,60 L200,59 L80,60 L42,56 Z' },
    ],
  },
];

function bioProjectStyle(color, variant) {
  const stroke = BIO_MARKER_STROKES[variant % BIO_MARKER_STROKES.length];
  const markerUrl = (scale) => {
    const paths = stroke.paths
      .map((p) => `<path fill="${color}" fill-opacity="${(p.opacity * scale).toFixed(3)}" d="${p.d}"/>`)
      .join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 80" preserveAspectRatio="none"><filter id="s" x="-3%" y="-12%" width="106%" height="124%"><feTurbulence type="fractalNoise" baseFrequency="0.015 0.7" numOctaves="2" seed="${stroke.seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.3"/><feGaussianBlur stdDeviation="0.35"/></filter><g filter="url(#s)">${paths}</g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };
  return {
    '--bio-project-color': color,
    '--bio-marker-idle': markerUrl(0.3),
    '--bio-marker-hover': markerUrl(1.25),
  };
}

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

    const bioThumbnails = this.props.data;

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
            <div className="f1-ns f4 fw4 dark-gray measure lh-copy">
              <Reveal effect="slideUp" duration={2000} big>
                  <p>
                    With the products I shipped, I impacted the lives of millions of people by{' '}
                    <Link to="/revolut-atm/" className="bio-project-link link" style={bioProjectStyle('#5A5EE9', 0)} data-title="Revolut's ATMs" data-color="#5A5EE9" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <BioThumbnail image={bioThumbnails.revolutAtm} />
                        &nbsp;rethinking
                      </span>
                      {' '} the UX of ATMs
                    </Link>
                    ,{' '}
                    <Link to="/additional-cards/" className="bio-project-link link" style={bioProjectStyle('#820ad1', 1)} data-title="Nubank's Additional Cards" data-color="#820ad1" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <BioThumbnail image={bioThumbnails.additionalCards} />
                        &nbsp;simplifying
                      </span>
                      {' '}their financial lives
                    </Link>
                    ,{' '}
                    <Link to="/shuffle/" className="bio-project-link link" style={bioProjectStyle('#820ad1', 2)} data-title="Nubank's Customer Support Platform" data-color="#820ad1" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <BioThumbnail image={bioThumbnails.shuffle} />
                        &nbsp;making
                      </span>
                      {' '}customer support faster and more humane
                    </Link>
                    ,{' '}
                    <Link to="/vtex-design-system/" className="bio-project-link link" style={bioProjectStyle('#f71b62', 3)} data-title="VTEX Design System" data-color="#f71b62" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <BioThumbnail image={bioThumbnails.vtexDesignSystem} />
                        &nbsp;scaling
                      </span>
                      {' '}e-commerces 
                    </Link>
                    , and{' '}
                    <Link to="/ciclomapa/" className="bio-project-link link" style={bioProjectStyle('#4EA76F', 4)} data-title="CicloMapa" data-color="#4EA76F" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <BioThumbnail image={bioThumbnails.ciclomapa} />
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
                    <Link to="/photography/" className="bio-project-link link" style={bioProjectStyle('#C46B45', 5)} data-title="Photography" data-color="#C46B45" onMouseEnter={this.showBioCursorTag} onMouseMove={this.moveBioCursorTag} onMouseLeave={this.hideBioCursorTag}>
                      <span className="bio-project-keep">
                        <BioThumbnail image={bioThumbnails.photography} />
                        &nbsp;taking
                      </span>
                      {' '}pictures
                    </Link>
                    , playing 🎹 music, and enjoying ☕ specialty coffee with {' '}
                    <a
                      className="bio-project-link link"
                      style={bioProjectStyle('#C4843A', 6)}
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
                        <BioThumbnail image={bioThumbnails.bananaPancakes} />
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
         fragment BioThumbnail on File {
           childImageSharp {
             # The text is 48px tall at most, so this covers screens up to 3x
             gatsbyImageData(
               height: 48
               layout: FIXED
               placeholder: NONE
               formats: [WEBP]
               outputPixelDensities: [1, 2, 3]
             )
           }
         }

         query {
           revolutAtm: file(sourceInstanceName: {eq: "pages"}, relativePath: {eq: "revolut-atm/cover.png"}) { ...BioThumbnail }
           additionalCards: file(sourceInstanceName: {eq: "pages"}, relativePath: {eq: "additional-cards/cover.png"}) { ...BioThumbnail }
           shuffle: file(sourceInstanceName: {eq: "pages"}, relativePath: {eq: "shuffle/cover.png"}) { ...BioThumbnail }
           vtexDesignSystem: file(sourceInstanceName: {eq: "pages"}, relativePath: {eq: "vtex-design-system/cover.png"}) { ...BioThumbnail }
           ciclomapa: file(sourceInstanceName: {eq: "pages"}, relativePath: {eq: "ciclomapa/cover.png"}) { ...BioThumbnail }
           photography: file(sourceInstanceName: {eq: "pages"}, relativePath: {eq: "photography/cover.png"}) { ...BioThumbnail }
           bananaPancakes: file(sourceInstanceName: {eq: "images"}, relativePath: {eq: "banana-pancakes.jpg"}) { ...BioThumbnail }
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