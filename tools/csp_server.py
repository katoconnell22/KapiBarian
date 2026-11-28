import http.server,sys,os
os.chdir(sys.argv[1]); port=int(sys.argv[2])
CSP="default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; connect-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:"
class H(http.server.SimpleHTTPRequestHandler):
  def end_headers(self): self.send_header('Content-Security-Policy',CSP); super().end_headers()
  def log_message(self,*a): pass
http.server.ThreadingHTTPServer(('',port),H).serve_forever()
