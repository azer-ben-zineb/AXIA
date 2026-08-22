'use client';

import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="custom-404-body">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css?family=Montserrat:400,600,700');
        @import url('https://fonts.googleapis.com/css?family=Catamaran:400,800');

        .custom-404-body {
          background-color: #fdfaf5;
          min-height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 20px;
          margin: 0;
          font-family: 'Montserrat', Helvetica, sans-serif;
          color: #bbb;
          box-sizing: border-box;
        }

        .custom-404-body * {
          box-sizing: border-box;
        }

        .custom-404-body h1 {
          text-align: center;
          margin: 30px 15px;
          font-size: 32px;
          font-weight: 700;
          color: #444;
        }

        .custom-404-body .zoom-area {
          max-width: 490px;
          margin: 10px auto 30px;
          font-size: 19px;
          text-align: center;
          color: #777;
          line-height: 1.6;
        }

        .custom-404-body .error-container {
          text-align: center;
          font-size: 106px;
          font-family: 'Catamaran', sans-serif;
          font-weight: 800;
          margin: 50px 15px 70px;
        }

        .custom-404-body .error-container > span {
          display: inline-block;
          position: relative;
        }

        .custom-404-body .error-container > span.four {
          width: 136px;
          height: 43px;
          border-radius: 999px;
          background:
            linear-gradient(140deg, rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.07) 43%, transparent 44%, transparent 100%),
            linear-gradient(105deg, transparent 0%, transparent 40%, rgba(0, 0, 0, 0.06) 41%, rgba(0, 0, 0, 0.07) 76%, transparent 77%, transparent 100%),
            linear-gradient(to right, #d89ca4, #e27b7e);
        }

        .custom-404-body .error-container > span.four:before,
        .custom-404-body .error-container > span.four:after {
          content: '';
          display: block;
          position: absolute;
          border-radius: 999px;
        }

        .custom-404-body .error-container > span.four:before {
          width: 43px;
          height: 156px;
          left: 60px;
          bottom: -43px;
          background:
            linear-gradient(128deg, rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.07) 40%, transparent 41%, transparent 100%),
            linear-gradient(116deg, rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.07) 50%, transparent 51%, transparent 100%),
            linear-gradient(to top, #99749D, #B895AB, #CC9AA6, #D7969E, #E0787F);
        }

        .custom-404-body .error-container > span.four:after {
          width: 137px;
          height: 43px;
          transform: rotate(-49.5deg);
          left: -18px;
          bottom: 36px;
          background: linear-gradient(to right, #99749D, #B895AB, #CC9AA6, #D7969E, #E0787F);
        }

        .custom-404-body .error-container > span.zero {
          vertical-align: text-top;
          width: 156px;
          height: 156px;
          border-radius: 999px;
          background: linear-gradient(-45deg, transparent 0%, rgba(0, 0, 0, 0.06) 50%, transparent 51%, transparent 100%),
            linear-gradient(to top right, #99749D, #99749D, #B895AB, #CC9AA6, #D7969E, #ED8687, #ED8687);
          overflow: hidden;
          animation: bgshadow 5s infinite;
        }

        .custom-404-body .error-container > span.zero:before {
          content: '';
          display: block;
          position: absolute;
          transform: rotate(45deg);
          width: 90px;
          height: 90px;
          background-color: transparent;
          left: 0px;
          bottom: 0px;
          background:
            linear-gradient(95deg, transparent 0%, transparent 8%, rgba(0, 0, 0, 0.07) 9%, transparent 50%, transparent 100%),
            linear-gradient(85deg, transparent 0%, transparent 19%, rgba(0, 0, 0, 0.05) 20%, rgba(0, 0, 0, 0.07) 91%, transparent 92%, transparent 100%);
        }

        .custom-404-body .error-container > span.zero:after {
          content: '';
          display: block;
          position: absolute;
          border-radius: 999px;
          width: 70px;
          height: 70px;
          left: 43px;
          bottom: 43px;
          background: #FDFAF5;
          box-shadow: -2px 2px 2px 0px rgba(0, 0, 0, 0.1);
        }

        .custom-404-body .screen-reader-text {
          position: absolute;
          top: -9999em;
          left: -9999em;
        }

        @keyframes bgshadow {
          0% {
            box-shadow: inset -160px 160px 0px 5px rgba(0, 0, 0, 0.4);
          }
          45% {
            box-shadow: inset 0px 0px 0px 0px rgba(0, 0, 0, 0.1);
          }
          55% {
            box-shadow: inset 0px 0px 0px 0px rgba(0, 0, 0, 0.1);
          }
          100% {
            box-shadow: inset 160px -160px 0px 5px rgba(0, 0, 0, 0.4);
          }
        }

        .custom-404-body .link-container {
          text-align: center;
          margin-top: 10px;
        }

        .custom-404-body a.more-link {
          text-transform: uppercase;
          font-size: 13px;
          font-weight: 700;
          background-color: #de7e85;
          padding: 12px 24px;
          border-radius: 6px;
          color: #fff;
          display: inline-block;
          margin-right: 5px;
          margin-bottom: 5px;
          line-height: 1.5;
          text-decoration: none;
          letter-spacing: 1px;
          transition: background-color 0.2s ease, transform 0.1s ease;
        }

        .custom-404-body a.more-link:hover {
          background-color: #ce6c74;
          transform: translateY(-1px);
        }
      `}</style>

      <h1>404 Error Page</h1>
      <p className="zoom-area">
        <b>Page introuvable</b> — La ressource que vous recherchez n'existe pas.
      </p>

      <section className="error-container">
        <span className="four">
          <span className="screen-reader-text">4</span>
        </span>
        <span className="zero">
          <span className="screen-reader-text">0</span>
        </span>
        <span className="four">
          <span className="screen-reader-text">4</span>
        </span>
      </section>

      <div className="link-container">
        <Link href="/dashboard" className="more-link">
          Retour au Tableau de bord
        </Link>
      </div>
    </main>
  );
}
