import { HOLIDAY_SOURCE_COMMENT_HTML, isHolidaySeason } from 'common'
import { SIGNED_IN_HINT_SCRIPT } from 'common/gotrue'
import Document, { Html, Head, Main, NextScript } from 'next/document'

export default class MyDocument extends Document {
  render() {
    return (
      <Html lang="en">
        <Head>
          <script dangerouslySetInnerHTML={{ __html: SIGNED_IN_HINT_SCRIPT }} />
        </Head>
        <body>
          {/* Hidden ASCII tree, as in the app router layout. */}
          {isHolidaySeason() && (
            <div
              className="sr-only"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: HOLIDAY_SOURCE_COMMENT_HTML }}
            />
          )}
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}
