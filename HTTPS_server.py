from http.server import HTTPServer, SimpleHTTPRequestHandler 
import ssl
httpd = HTTPServer(('0.0.0.0', 4443), SimpleHTTPRequestHandler)
ssl_ctx = ssl.SSLContext(
    protocol=ssl.PROTOCOL_TLS_SERVER)
ssl_ctx.check_hostname = False # If set to True, only the hostname that matches the certificate will be accepted
ssl_ctx.load_cert_chain(certfile='../cert.pem', keyfile="../key.pem")
httpd.socket = ssl_ctx.wrap_socket(
    httpd.socket,
    server_side=True)
print("Listening on 0.0.0.0:4443")
httpd.serve_forever()