WHILSON SOFTWARE PVT LTD - WEBSITE
==================================

Static website (HTML/CSS/JS), no database or server-side code needed.

FILES
  index.html            Home page (all sections, incl. AI and AI-readiness check)
  404.html              Error page
  .htaccess             Apache settings (caching, compression, security headers, 404)
  assets/css/style.css  Styles
  assets/js/main.js     Menu, animations, contact form
  assets/img/logo.svg   Logo / favicon
  whilson.conf          Sample Apache virtual host

DEPLOY ON APACHE HTTPD
  RHEL / CentOS / Rocky / Alma:
    sudo dnf install httpd
    sudo mkdir -p /var/www/whilson
    sudo cp -r ./* ./.htaccess /var/www/whilson/
    sudo cp whilson.conf /etc/httpd/conf.d/        (edit ServerName first)
    sudo restorecon -Rv /var/www/whilson            (SELinux)
    sudo systemctl enable --now httpd
    sudo firewall-cmd --permanent --add-service=http && sudo firewall-cmd --reload

  Ubuntu / Debian:
    sudo apt install apache2
    sudo mkdir -p /var/www/whilson
    sudo cp -r ./* ./.htaccess /var/www/whilson/
    sudo cp whilson.conf /etc/apache2/sites-available/   (edit ServerName; change
         "logs/" paths to ${APACHE_LOG_DIR}/)
    sudo a2enmod headers expires deflate rewrite
    sudo a2ensite whilson && sudo systemctl reload apache2

  Quick option: copy the files into the default document root (/var/www/html).
  For .htaccess to take effect, that directory needs "AllowOverride All".

  HTTPS: sudo certbot --apache -d www.example.com

BEFORE GOING LIVE - fill in placeholders
  whilson.conf : ServerName / ServerAlias

CONTACT FORM
  Enquiries are emailed to director@whilsoft.in via FormSubmit (formsubmit.co).
  ONE-TIME ACTIVATION: the first enquiry sent from the live site triggers an
  "Activate Form" email from FormSubmit to director@whilsoft.in. Click the link in
  it; after that every enquiry arrives in that inbox. Check spam if not seen.
  Optional: FormSubmit's activation email also gives a random alias string. Put
  it in ENQUIRY_EMAIL (assets/js/main.js) to hide the address from spam bots.
