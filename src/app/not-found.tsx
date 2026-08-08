import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f8fafc',
      padding: '20px',
      textAlign: 'center'
    }}>
      <h1 style={{
        fontSize: '120px',
        fontWeight: '800',
        color: '#0f172a',
        margin: '0',
        lineHeight: '1'
      }}>404</h1>
      <h2 style={{
        fontSize: '32px',
        fontWeight: '600',
        color: '#334155',
        marginTop: '20px',
        marginBottom: '10px'
      }}>Page Not Found</h2>
      <p style={{
        fontSize: '16px',
        color: '#64748b',
        maxWidth: '500px',
        marginBottom: '40px'
      }}>
        Oops! The page or invitation you are looking for doesn&apos;t seem to exist. It might have been moved or deleted.
      </p>
      
      <Link href="/" style={{
        backgroundColor: '#0f172a',
        color: '#ffffff',
        padding: '14px 28px',
        borderRadius: '50px',
        fontSize: '16px',
        fontWeight: '600',
        textDecoration: 'none',
        transition: 'background-color 0.2s ease'
      }}>
        Return to Home
      </Link>
    </div>
  );
}
