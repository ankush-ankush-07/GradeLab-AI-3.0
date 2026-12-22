"""Optional private Wi-Fi demo. Normal startup stays on loopback."""
from ipaddress import IPv4Address,ip_network
from io import BytesIO
import secrets
import socket
import sys
import threading
from flask import request, abort, send_file, session, jsonify

PRIVATE=[ip_network(x) for x in ('192.168.0.0/16','10.0.0.0/8','172.16.0.0/12')]

def candidate_ips():
    found=[]
    try:
        adapters=socket.getaddrinfo(socket.gethostname(),None,socket.AF_INET)
    except OSError:
        return []
    for _,_,_,_,addr in adapters:
        ip=addr[0]
        if ip not in found and any(IPv4Address(ip) in subnet for subnet in PRIVATE):
            found.append(ip)
    return found

def remote():
    return request.remote_addr not in ('127.0.0.1','::1',None)

def install_phone(app):
    app.config.update(PHONE_URL='',PHONE_PIN=secrets.token_hex(5))
    @app.before_request
    def student_access():
        if not remote():return
        if app.config.get("PUBLIC_DEPLOYMENT"):return
        if not app.config['PHONE_URL']:abort(403)
        if request.endpoint in ('static','status','index','connect_phone'):return
        if not session.get('paired'):abort(403)
        if request.endpoint!='api' or request.view_args.get('action')=='setup':abort(403)

    @app.post('/pair')
    def connect_phone():
        if not app.config['PHONE_URL'] or request.headers.get('X-GradeLab')!='local':abort(403)
        pin=str((request.get_json(silent=True) or {}).get('pin','')).strip().lower()
        if not secrets.compare_digest(pin.encode(),app.config['PHONE_PIN'].encode()):
            return jsonify(error='Check the code shown on the laptop.'),400
        session['paired']=True
        return jsonify(ok=True)

    @app.get('/qr.png')
    def phone_qr():
        if remote() or not app.config['PHONE_URL']:abort(404)
        import qrcode
        img=qrcode.make(app.config['PHONE_URL']+'#join='+app.config['PHONE_PIN'])
        f=BytesIO();img.save(f,format="PNG");f.seek(0)
        return send_file(f,mimetype='image/png')

def start_phone(app):
    from werkzeug.serving import make_server
    ips=candidate_ips()
    if '--ip' in sys.argv:
        try:
            address=sys.argv[sys.argv.index('--ip')+1]
            if not any(IPv4Address(address) in net for net in PRIVATE):raise ValueError()
        except (ValueError,IndexError):
            print('Supply a private Wi-Fi IPv4 address after --ip. Laptop mode only.')
            return
    elif ips:address=ips[0]
    else:
        print('No private Wi-Fi address found. Laptop mode only. Connect to Wi-Fi and restart with --mobile --ip YOUR_WIFI_IPV4.')
        return
    app.config['TRUSTED_HOSTS'].append(address)
    try:
        server=make_server(address,5001,app)
    except (SystemExit,OSError):
        print('Could not start the Wi-Fi listener. Laptop mode only.')
        return
    app.config['PHONE_URL']='http://'+address+':5001/'
    threading.Thread(target=server.serve_forever,daemon=True).start()
    print('Student demo on private Wi-Fi only. HTTP is not encrypted. Use fictional records and demo passwords.')
    print('Student link:',app.config['PHONE_URL'],'   Pairing code:',app.config['PHONE_PIN'],flush=True)
