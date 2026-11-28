import { Link } from 'react-router-dom';
import Page from '../components/Page';
import PageHeader from '../components/PageHeader';

export default function NotFound() {
  return (
    <Page title="Page not found">
      <PageHeader
        eyebrow="Error 404"
        title={<>A missing <em>jewel</em></>}
        intro="The page you’re looking for has moved or never existed."
        image="hoopsBlur"
        imageAlt="Twisted gold hoops balanced on a stone in soft light"
        imagePosition="70% 50%"
      >
        <Link to="/" className="btn btn-dark">Return home</Link>
      </PageHeader>
    </Page>
  );
}
