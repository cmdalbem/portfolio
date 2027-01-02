import React from 'react'
import PropTypes from 'prop-types'
import Helmet from 'react-helmet'
import { StaticQuery, graphql } from 'gatsby'

import image from '../images/selfie.png';

import Header from './Header'
import Footer from './Footer'
import DotGrid from './DotGrid'
import { ThemeProvider } from './ThemeContext'

import './tachyons.min.css'
import './layout.css'

const Layout = ({ children, location }) => (
  <StaticQuery
    query={graphql`
      query SiteTitleQuery {
        site {
          siteMetadata {
            title
          }
        }
      }
    `}
    render={data => {
      let isHome = true;
      if (location && location.pathname) {
        isHome = location.pathname === '/';
      } else if (typeof window !== `undefined`) {
        isHome = window.location.pathname === '/';
      }

      const globalPadding = 'ph5-ns ph4-m ph3 ';

      return (
        <ThemeProvider>
          <div className="parallax">
            {isHome &&
              <DotGrid 
                dotSize={1}
                columns={12}
                opacity={0.5}
                blendMode="difference"
                className="dot-grid--offset"
              />
            }
            
            <Helmet>
              <html lang="en"/>

              <title>Cristiano Dalbem — Design Engineer Portfolio</title>

              <meta property="og:title" content="Cristiano Dalbem — Design Engineer Portfolio"/>
              <meta property="og:site_name" content="Cristiano Dalbem — Design Engineer Portfolio"/>
              <meta property="og:description" content="Portfolio of Cristiano Dalbem, a designer of products and systems, with UX case studies of professional and personal projects."/>
              <meta property="og:image" content={'https://www.cristianodalbem.com' + image}/>
              <meta property="og:url" content="https://www.cristianodalbem.com/"/>
              <meta property="og:type" content="website"/>

              <meta name="twitter:card" content="summary_large_image"/>
              <meta name="twitter:title" content="Cristiano Dalbem — Design Engineer Portfolio"/>
              <meta name="twitter:description" content="Portfolio of Cristiano Dalbem, a designer of products and systems, with UX case studies of professional and personal projects."/>
            </Helmet>
  
            <Header isHome={isHome} globalPadding={globalPadding}/>

            <div className={globalPadding}>
              {children}
            </div>

            <div className={`${globalPadding} bg-light-gray`}>
              <Footer/>
            </div>
          </div>
        </ThemeProvider>
      )
    }}
  />
)

Layout.propTypes = {
  children: PropTypes.node.isRequired,
}

export default Layout
