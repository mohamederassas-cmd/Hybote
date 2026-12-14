(function () {
  'use strict';

  // Kundenseite fuer Instagram + E-Mail (26.09.2026). WhatsApp bleibt auf meta-connect.html;
  // der Kanal steckt signiert im Einladungs-Token und wird ueber /api/connect/invite gelesen.
  // Instagram (31.10.2026): Business Login for Instagram ueber /api/connect/ig/start, kein Facebook-Konto noetig.
  // INSTAGRAM_SIGNUP_ENABLED=1 plus IG_APP_ID/IG_APP_SECRET (Vercel) schalten die Ansicht frei; bis zum App Review
  // gehen nur eigene Konten und Instagram-Tester.

  const translations = {
    en: {
      dir: 'ltr', titlePage: 'HYBOTE – Connect', eyebrow: 'Secure account connection',
      titleEmail: 'Connect your mailbox to HYBOTE', titleInstagram: 'Connect Instagram to HYBOTE', title: 'Connect to HYBOTE',
      introEmail: 'Grant HYBOTE access to the mailbox that receives your customer inquiries. You sign in directly with your provider and can revoke the access at any time.',
      introInstagram: 'Authorize HYBOTE for the Instagram professional account of your business through the official Meta dialog.',
      intro: 'Grant HYBOTE access through your provider’s official sign-in. You stay in control and can revoke the access at any time.',
      trustLogin: 'Official provider sign-in', trustPassword: 'HYBOTE never sees your password', trustRevoke: 'Access can be revoked anytime',
      stepsTitle: 'How it works', step1Title: 'Choose your provider', step1Body: 'Microsoft 365 / Outlook, Google Workspace / Gmail or any other mailbox.',
      step2Title: 'Sign in with your provider', step2Body: 'The sign-in happens directly at Microsoft or Google. For other providers you enter the IMAP/SMTP details of your mailbox.',
      step3Title: 'Done', step3Body: 'HYBOTE stores only a revocable access permission and completes the technical activation.',
      prereqTitle: 'Before you start', prereq1: 'Access to the business mailbox that receives customer inquiries', prereq2: 'Microsoft 365: your IT administrator may need to approve the access', prereq3: 'Other providers: IMAP and SMTP settings plus an app password',
      gateTitle: 'Please use your personal invitation link', gateBody: 'This page can only be opened through the personal link HYBOTE sent you. If your link has expired, we will gladly send you a new one.', gateAction: 'Request a new link',
      providersTitle: 'Connect your mailbox', providersIntro: 'Choose the provider of the mailbox for',
      provMicrosoft: 'Microsoft 365 / Outlook', provMicrosoftSub: 'Sign in with your Microsoft account', provGoogle: 'Google Workspace / Gmail', provGoogleSub: 'Sign in with your Google account', provImap: 'Other provider', provImapSub: 'IMAP and SMTP with an app password',
      finePrintEmail: 'You sign in directly with your provider. HYBOTE only receives a revocable access permission for this mailbox.',
      imapTitle: 'Mailbox details', imapIntro: 'Enter the IMAP and SMTP settings of your mailbox. Use an app password if your provider offers one.',
      addressLabel: 'Mailbox address', userLabel: 'Username', userHint: '(usually the address)', passwordLabel: 'Password / app password', imapHostLabel: 'IMAP server', imapPortLabel: 'IMAP port', smtpHostLabel: 'SMTP server', smtpPortLabel: 'SMTP port', tlsLabel: 'Encrypted connection (SSL/TLS, recommended)',
      authority: 'I am authorized to connect this mailbox for the company named above.', privacyPrefix: 'I accept the', privacyLink: 'Privacy Policy', privacySuffix: 'and the processing of the connection data.',
      connectImap: 'Check and connect', connecting: 'Connecting …', backToProviders: 'Back to provider selection',
      detectFound: 'Server settings for {label} filled in. Please check them briefly.', detectAppPassword: 'This provider requires an app password from your account settings, not your normal password.', detectMicrosoft: 'This mailbox runs on Microsoft. Please go back and choose “Microsoft 365 / Outlook” – no app password needed there.',
      igPendingTitle: 'Instagram connection is being enabled', igPendingBody: 'Meta is currently approving the Instagram permissions for HYBOTE. Your personal link stays valid: as soon as the approval is in place, this page will guide you through the connection. We will let you know.',
      igTitle: 'Connect Instagram', igIntro: 'Authorize HYBOTE for the Instagram professional account of your business.', igConnectButton: 'Connect with Instagram', igOpenInbox: 'View live conversations', igAccountLabel: 'Instagram account', igSuccessTitle: 'Instagram connected', igSuccessBody: 'Your Instagram account is securely connected to HYBOTE. We will now complete the technical activation.',
      igInboxTitle: 'Live Conversations · Instagram Direct', igInboxSub: 'Inbound Direct messages and replies linked by conversation thread', igWebhookLive: 'Webhook active · Live sync', igRefresh: 'Refresh', igEmptyTitle: 'Waiting for incoming Instagram Direct messages', igEmptyBody: 'This account is subscribed to the messages webhook. Send a Direct message to the connected Instagram account to watch the conversation thread update here in real time.', igThreadsLabel: 'Conversations', igThreadTitle: 'Conversation Thread', igThreadIdLabel: 'Thread ID:', igMsgCountOne: '1 message', igMsgCountMany: '{n} messages', igRoleInbound: 'Customer · Inbound DM (Webhook)', igRoleAssistant: 'HYBOTE Assistant · Instagram Send API', igRoleOwner: 'Business Owner · Instagram App (Echo)', igNewReplyBadge: 'New inbound reply', igInboxError: 'Could not load live conversations right now. Retrying …',
      igStep1Title: 'Start the connection', igStep1Body: 'Click “Connect with Instagram” on this page.', igStep2Title: 'Sign in with Instagram', igStep2Body: 'You sign in directly at Instagram with the professional account of your business and allow access. No Facebook account needed.', igPrereq1: 'An Instagram professional account (business or creator)', igPrereq2: 'The login details of this Instagram account', igPrereq3: 'No Facebook account or Facebook page required',
      successTitle: 'Mailbox connected', successBody: 'The access permission was securely delivered to HYBOTE. We will now complete the technical activation.', alreadyConnected: 'This mailbox is already connected to HYBOTE. Nothing else to do.',
      provider: 'Provider', address: 'Mailbox', connectedAt: 'Connected', backHome: 'Back to HYBOTE', support: 'Need help?', terms: 'Terms', deletion: 'Data deletion',
      invalidForm: 'Please fill in all fields and accept both confirmations.', sessionFailed: 'The secure session could not be started. Please reload the page.',
      imapFailed: 'The IMAP login failed. Please check server, port, username and app password.', smtpFailed: 'The SMTP login failed. Please check the SMTP server and port.',
      serverError: 'The connection could not be stored securely. Try again or contact HYBOTE.', oauthDenied: 'The sign-in was cancelled. No changes were made.', oauthFailed: 'The provider could not complete the sign-in. Please try again or contact HYBOTE.',
      stateInvalid: 'The sign-in session expired. Please start again from this page.', providerNotAllowed: 'This provider is not enabled for your invitation. Please contact HYBOTE.', notConfigured: 'This provider is not available yet. Please contact HYBOTE.',
      tooManyAttempts: 'Too many attempts. Please wait a few minutes.', inviteInvalid: 'Your invitation link is no longer valid. Please contact HYBOTE for a new one.', igNotEnabled: 'The Instagram connection is not enabled yet.'
    },
    de: {
      dir: 'ltr', titlePage: 'HYBOTE – Verbinden', eyebrow: 'Sichere Kontoverbindung',
      titleEmail: 'Postfach mit HYBOTE verbinden', titleInstagram: 'Instagram mit HYBOTE verbinden', title: 'Mit HYBOTE verbinden',
      introEmail: 'Geben Sie HYBOTE Zugriff auf das Postfach, in dem Ihre Kundenanfragen eingehen. Sie melden sich direkt bei Ihrem Anbieter an und können den Zugriff jederzeit widerrufen.',
      introInstagram: 'Autorisieren Sie HYBOTE über den offiziellen Meta-Dialog für das Instagram-Professional-Konto Ihres Unternehmens.',
      intro: 'Erteilen Sie HYBOTE den Zugriff über die offizielle Anmeldung Ihres Anbieters. Sie behalten die Kontrolle und können den Zugriff jederzeit widerrufen.',
      trustLogin: 'Offizielle Anbieter-Anmeldung', trustPassword: 'HYBOTE sieht Ihr Passwort nie', trustRevoke: 'Zugriff jederzeit widerrufbar',
      stepsTitle: 'So funktioniert es', step1Title: 'Anbieter wählen', step1Body: 'Microsoft 365 / Outlook, Google Workspace / Gmail oder ein beliebiges anderes Postfach.',
      step2Title: 'Bei Ihrem Anbieter anmelden', step2Body: 'Die Anmeldung erfolgt direkt bei Microsoft oder Google. Bei anderen Anbietern tragen Sie die IMAP/SMTP-Daten Ihres Postfachs ein.',
      step3Title: 'Fertig', step3Body: 'HYBOTE speichert nur eine widerrufbare Zugriffsberechtigung und übernimmt die technische Einrichtung.',
      prereqTitle: 'Bevor Sie starten', prereq1: 'Zugang zum geschäftlichen Postfach, in dem Kundenanfragen eingehen', prereq2: 'Microsoft 365: ggf. muss Ihr IT-Administrator den Zugriff freigeben', prereq3: 'Andere Anbieter: IMAP- und SMTP-Daten sowie ein App-Passwort',
      gateTitle: 'Bitte nutzen Sie Ihren persönlichen Einladungslink', gateBody: 'Diese Seite lässt sich nur über den persönlichen Link öffnen, den HYBOTE Ihnen geschickt hat. Ist Ihr Link abgelaufen, senden wir Ihnen gern einen neuen.', gateAction: 'Neuen Link anfordern',
      providersTitle: 'Postfach verbinden', providersIntro: 'Wählen Sie den Anbieter des Postfachs für',
      provMicrosoft: 'Microsoft 365 / Outlook', provMicrosoftSub: 'Anmeldung mit Ihrem Microsoft-Konto', provGoogle: 'Google Workspace / Gmail', provGoogleSub: 'Anmeldung mit Ihrem Google-Konto', provImap: 'Anderer Anbieter', provImapSub: 'IMAP und SMTP mit App-Passwort',
      finePrintEmail: 'Sie melden sich direkt bei Ihrem Anbieter an. HYBOTE erhält nur eine widerrufbare Zugriffsberechtigung für dieses Postfach.',
      imapTitle: 'Postfachdaten', imapIntro: 'Tragen Sie die IMAP- und SMTP-Daten Ihres Postfachs ein. Verwenden Sie ein App-Passwort, wenn Ihr Anbieter eines anbietet.',
      addressLabel: 'Postfachadresse', userLabel: 'Benutzername', userHint: '(meist die Adresse)', passwordLabel: 'Passwort / App-Passwort', imapHostLabel: 'IMAP-Server', imapPortLabel: 'IMAP-Port', smtpHostLabel: 'SMTP-Server', smtpPortLabel: 'SMTP-Port', tlsLabel: 'Verschlüsselte Verbindung (SSL/TLS, empfohlen)',
      authority: 'Ich bin berechtigt, dieses Postfach für das oben genannte Unternehmen zu verbinden.', privacyPrefix: 'Ich akzeptiere die', privacyLink: 'Datenschutzerklärung', privacySuffix: 'und die Verarbeitung der Verbindungsdaten.',
      connectImap: 'Prüfen und verbinden', connecting: 'Verbinde …', backToProviders: 'Zurück zur Anbieterwahl',
      detectFound: 'Servereinstellungen für {label} eingetragen. Bitte kurz prüfen.', detectAppPassword: 'Dieser Anbieter verlangt ein App-Passwort aus Ihren Kontoeinstellungen, nicht Ihr normales Passwort.', detectMicrosoft: 'Dieses Postfach läuft über Microsoft. Bitte zurück und „Microsoft 365 / Outlook“ wählen – dort ohne App-Passwort.',
      igPendingTitle: 'Instagram-Anbindung wird freigeschaltet', igPendingBody: 'Meta prüft derzeit die Instagram-Berechtigungen für HYBOTE. Ihr persönlicher Link bleibt gültig: Sobald die Freigabe vorliegt, führt Sie diese Seite durch die Verbindung. Wir melden uns.',
      igTitle: 'Instagram verbinden', igIntro: 'Autorisieren Sie HYBOTE für das Instagram-Professional-Konto Ihres Unternehmens.', igConnectButton: 'Mit Instagram verbinden', igOpenInbox: 'Live-Konversationen ansehen', igAccountLabel: 'Instagram-Konto', igSuccessTitle: 'Instagram verbunden', igSuccessBody: 'Ihr Instagram-Konto ist sicher mit HYBOTE verbunden. Wir übernehmen jetzt die technische Einrichtung.',
      igInboxTitle: 'Live-Konversationen · Instagram Direct', igInboxSub: 'Eingehende Direktnachrichten und Antworten nach Gesprächs-Thread', igWebhookLive: 'Webhook aktiv · Live-Sync', igRefresh: 'Aktualisieren', igEmptyTitle: 'Warte auf eingehende Instagram-Direktnachrichten', igEmptyBody: 'Dieses Konto ist für den Nachrichten-Webhook angemeldet. Senden Sie eine Direktnachricht an das verbundene Instagram-Konto, um den Gesprächsverlauf hier live zu sehen.', igThreadsLabel: 'Konversationen', igThreadTitle: 'Gesprächs-Thread', igThreadIdLabel: 'Thread-ID:', igMsgCountOne: '1 Nachricht', igMsgCountMany: '{n} Nachrichten', igRoleInbound: 'Kunde · Eingehende DM (Webhook)', igRoleAssistant: 'HYBOTE-Assistent · Instagram Send API', igRoleOwner: 'Inhaber · Instagram-App (Echo)', igNewReplyBadge: 'Neue Antwort', igInboxError: 'Live-Konversationen konnten gerade nicht geladen werden. Neuer Versuch …',
      igStep1Title: 'Verbindung starten', igStep1Body: 'Auf dieser Seite auf „Mit Instagram verbinden“ klicken.', igStep2Title: 'Bei Instagram anmelden', igStep2Body: 'Sie melden sich direkt bei Instagram mit dem Profi-Konto Ihres Unternehmens an und erlauben den Zugriff. Ein Facebook-Konto ist nicht nötig.', igPrereq1: 'Ein Instagram-Professional-Konto (Unternehmen oder Creator)', igPrereq2: 'Die Anmeldedaten dieses Instagram-Kontos', igPrereq3: 'Kein Facebook-Konto und keine Facebook-Seite nötig',
      successTitle: 'Postfach verbunden', successBody: 'Die Zugriffsberechtigung wurde sicher an HYBOTE übermittelt. Wir übernehmen jetzt die technische Einrichtung.', alreadyConnected: 'Dieses Postfach ist bereits mit HYBOTE verbunden. Es ist nichts weiter zu tun.',
      provider: 'Anbieter', address: 'Postfach', connectedAt: 'Verbunden', backHome: 'Zurück zu HYBOTE', support: 'Brauchen Sie Hilfe?', terms: 'AGB', deletion: 'Datenlöschung',
      invalidForm: 'Bitte alle Felder ausfüllen und beide Bestätigungen setzen.', sessionFailed: 'Die sichere Sitzung konnte nicht gestartet werden. Bitte Seite neu laden.',
      imapFailed: 'Die IMAP-Anmeldung ist fehlgeschlagen. Bitte Server, Port, Benutzername und App-Passwort prüfen.', smtpFailed: 'Die SMTP-Anmeldung ist fehlgeschlagen. Bitte SMTP-Server und Port prüfen.',
      serverError: 'Die Verbindung konnte nicht sicher gespeichert werden. Bitte erneut versuchen oder HYBOTE kontaktieren.', oauthDenied: 'Die Anmeldung wurde abgebrochen. Es wurde nichts geändert.', oauthFailed: 'Der Anbieter konnte die Anmeldung nicht abschließen. Bitte erneut versuchen oder HYBOTE kontaktieren.',
      stateInvalid: 'Die Anmeldesitzung ist abgelaufen. Bitte hier neu starten.', providerNotAllowed: 'Dieser Anbieter ist für Ihre Einladung nicht freigegeben. Bitte HYBOTE kontaktieren.', notConfigured: 'Dieser Anbieter ist noch nicht verfügbar. Bitte HYBOTE kontaktieren.',
      tooManyAttempts: 'Zu viele Versuche. Bitte einige Minuten warten.', inviteInvalid: 'Ihr Einladungslink ist nicht mehr gültig. Bitte HYBOTE um einen neuen bitten.', igNotEnabled: 'Die Instagram-Anbindung ist noch nicht freigeschaltet.'
    },
    ar: {
      dir: 'rtl', titlePage: 'HYBOTE – الربط', eyebrow: 'ربط آمن للحساب',
      titleEmail: 'ربط صندوق البريد مع HYBOTE', titleInstagram: 'ربط إنستغرام مع HYBOTE', title: 'الربط مع HYBOTE',
      introEmail: 'امنحوا HYBOTE صلاحية الوصول إلى صندوق البريد الذي تصل إليه استفسارات عملائكم. تسجلون الدخول مباشرة لدى مزود الخدمة ويمكنكم إلغاء الصلاحية في أي وقت.',
      introInstagram: 'فوّضوا HYBOTE عبر نافذة Meta الرسمية لحساب إنستغرام الاحترافي الخاص بشركتكم.',
      intro: 'امنحوا HYBOTE الصلاحية عبر تسجيل الدخول الرسمي لدى مزود الخدمة. تبقى السيطرة لديكم ويمكنكم إلغاء الصلاحية في أي وقت.',
      trustLogin: 'تسجيل دخول رسمي لدى المزود', trustPassword: 'لا ترى HYBOTE كلمة المرور أبداً', trustRevoke: 'يمكن إلغاء الصلاحية في أي وقت',
      stepsTitle: 'كيف يعمل', step1Title: 'اختيار المزود', step1Body: 'Microsoft 365 / Outlook أو Google Workspace / Gmail أو أي صندوق بريد آخر.',
      step2Title: 'تسجيل الدخول لدى المزود', step2Body: 'يتم تسجيل الدخول مباشرة لدى Microsoft أو Google. لدى المزودين الآخرين تُدخلون بيانات IMAP/SMTP لصندوق البريد.',
      step3Title: 'تم', step3Body: 'تحفظ HYBOTE صلاحية وصول قابلة للإلغاء فقط وتتولى التفعيل التقني.',
      prereqTitle: 'قبل البدء', prereq1: 'الوصول إلى صندوق بريد العمل الذي تصل إليه استفسارات العملاء', prereq2: 'Microsoft 365: قد يلزم موافقة مسؤول تقنية المعلومات', prereq3: 'مزودون آخرون: بيانات IMAP و SMTP وكلمة مرور تطبيق',
      gateTitle: 'يرجى استخدام رابط الدعوة الشخصي', gateBody: 'لا يمكن فتح هذه الصفحة إلا عبر الرابط الشخصي الذي أرسلته HYBOTE إليكم. إذا انتهت صلاحية الرابط، سنرسل لكم رابطاً جديداً بكل سرور.', gateAction: 'طلب رابط جديد',
      providersTitle: 'ربط صندوق البريد', providersIntro: 'اختاروا مزود صندوق البريد لـ',
      provMicrosoft: 'Microsoft 365 / Outlook', provMicrosoftSub: 'تسجيل الدخول بحساب Microsoft', provGoogle: 'Google Workspace / Gmail', provGoogleSub: 'تسجيل الدخول بحساب Google', provImap: 'مزود آخر', provImapSub: 'IMAP و SMTP مع كلمة مرور تطبيق',
      finePrintEmail: 'تسجلون الدخول مباشرة لدى مزود الخدمة. تحصل HYBOTE على صلاحية وصول قابلة للإلغاء لهذا الصندوق فقط.',
      imapTitle: 'بيانات صندوق البريد', imapIntro: 'أدخلوا بيانات IMAP و SMTP لصندوق البريد. استخدموا كلمة مرور تطبيق إن كان المزود يوفرها.',
      addressLabel: 'عنوان صندوق البريد', userLabel: 'اسم المستخدم', userHint: '(عادةً العنوان)', passwordLabel: 'كلمة المرور / كلمة مرور التطبيق', imapHostLabel: 'خادم IMAP', imapPortLabel: 'منفذ IMAP', smtpHostLabel: 'خادم SMTP', smtpPortLabel: 'منفذ SMTP', tlsLabel: 'اتصال مشفر (SSL/TLS، موصى به)',
      authority: 'أنا مخوّل بربط هذا الصندوق للشركة المذكورة أعلاه.', privacyPrefix: 'أوافق على', privacyLink: 'سياسة الخصوصية', privacySuffix: 'ومعالجة بيانات الربط.',
      connectImap: 'التحقق والربط', connecting: 'جارٍ الربط …', backToProviders: 'العودة إلى اختيار المزود',
      detectFound: 'تم إدخال إعدادات الخادم الخاصة بـ {label}. يرجى مراجعتها سريعًا.', detectAppPassword: 'يتطلب هذا المزود كلمة مرور تطبيق من إعدادات حسابك، وليس كلمة مرورك العادية.', detectMicrosoft: 'يعمل هذا البريد عبر Microsoft. يرجى الرجوع واختيار «Microsoft 365 / Outlook» – دون الحاجة إلى كلمة مرور تطبيق.',
      igPendingTitle: 'يتم تفعيل ربط إنستغرام', igPendingBody: 'تقوم Meta حالياً بمراجعة صلاحيات إنستغرام لـ HYBOTE. يبقى رابطكم الشخصي صالحاً: بمجرد توفر الموافقة سترشدكم هذه الصفحة خلال الربط. سنتواصل معكم.',
      igTitle: 'ربط إنستغرام', igIntro: 'فوّضوا HYBOTE لحساب إنستغرام الاحترافي الخاص بشركتكم.', igConnectButton: 'الربط مع إنستغرام', igOpenInbox: 'عرض المحادثات المباشرة', igAccountLabel: 'حساب إنستغرام', igSuccessTitle: 'تم ربط إنستغرام', igSuccessBody: 'تم ربط حسابك على إنستغرام بأمان مع HYBOTE. سنتولى الآن التفعيل التقني.',
      igInboxTitle: 'المحادثات المباشرة · رسائل إنستغرام', igInboxSub: 'الرسائل الواردة والردود مرتبطة حسب سلسلة المحادثة', igWebhookLive: 'Webhook نشط · مزامنة مباشرة', igRefresh: 'تحديث', igEmptyTitle: 'بانتظار رسائل إنستغرام الواردة', igEmptyBody: 'الحساب مشترك في Webhook الرسائل. أرسل رسالة مباشرة إلى حساب إنستغرام المتصل لمشاهدة المحادثة تتحدث هنا فورياً.', igThreadsLabel: 'المحادثات', igThreadTitle: 'سلسلة المحادثة', igThreadIdLabel: 'معرّف المحادثة:', igMsgCountOne: 'رسالة واحدة', igMsgCountMany: '{n} رسائل', igRoleInbound: 'العميل · رسالة واردة (Webhook)', igRoleAssistant: 'مساعد HYBOTE · Send API', igRoleOwner: 'صاحب العمل · تطبيق إنستغرام (Echo)', igNewReplyBadge: 'رد وارد جديد', igInboxError: 'تعذر تحميل المحادثات المباشرة حالياً. جارٍ إعادة المحاولة …',
      igStep1Title: 'بدء الربط', igStep1Body: 'اضغطوا على «الربط مع إنستغرام» في هذه الصفحة.', igStep2Title: 'تسجيل الدخول في إنستغرام', igStep2Body: 'تسجلون الدخول مباشرة في إنستغرام بالحساب الاحترافي لشركتكم وتمنحون الصلاحية. لا حاجة إلى حساب فيسبوك.', igPrereq1: 'حساب إنستغرام احترافي (أعمال أو صانع محتوى)', igPrereq2: 'بيانات تسجيل الدخول لهذا الحساب على إنستغرام', igPrereq3: 'لا حاجة إلى حساب أو صفحة على فيسبوك',
      successTitle: 'تم ربط صندوق البريد', successBody: 'تم إرسال صلاحية الوصول بأمان إلى HYBOTE. سنتولى الآن التفعيل التقني.', alreadyConnected: 'هذا الصندوق مرتبط بالفعل مع HYBOTE. لا حاجة لأي إجراء إضافي.',
      provider: 'المزود', address: 'صندوق البريد', connectedAt: 'تم الربط', backHome: 'العودة إلى HYBOTE', support: 'هل تحتاجون مساعدة؟', terms: 'الشروط', deletion: 'حذف البيانات',
      invalidForm: 'يرجى تعبئة جميع الحقول والموافقة على التأكيدين.', sessionFailed: 'تعذر بدء الجلسة الآمنة. يرجى إعادة تحميل الصفحة.',
      imapFailed: 'فشل تسجيل الدخول عبر IMAP. يرجى التحقق من الخادم والمنفذ واسم المستخدم وكلمة مرور التطبيق.', smtpFailed: 'فشل تسجيل الدخول عبر SMTP. يرجى التحقق من خادم SMTP والمنفذ.',
      serverError: 'تعذر حفظ الربط بأمان. حاولوا مجدداً أو تواصلوا مع HYBOTE.', oauthDenied: 'تم إلغاء تسجيل الدخول. لم يتم تغيير أي شيء.', oauthFailed: 'لم يتمكن المزود من إتمام تسجيل الدخول. حاولوا مجدداً أو تواصلوا مع HYBOTE.',
      stateInvalid: 'انتهت جلسة تسجيل الدخول. يرجى البدء من جديد من هذه الصفحة.', providerNotAllowed: 'هذا المزود غير مفعّل لدعوتكم. يرجى التواصل مع HYBOTE.', notConfigured: 'هذا المزود غير متاح حالياً. يرجى التواصل مع HYBOTE.',
      tooManyAttempts: 'محاولات كثيرة. يرجى الانتظار بضع دقائق.', inviteInvalid: 'رابط الدعوة لم يعد صالحاً. يرجى طلب رابط جديد من HYBOTE.', igNotEnabled: 'ربط إنستغرام غير مفعّل بعد.'
    },
    ru: {
      dir: 'ltr', titlePage: 'HYBOTE – Подключение', eyebrow: 'Безопасное подключение аккаунта',
      titleEmail: 'Подключить почтовый ящик к HYBOTE', titleInstagram: 'Подключить Instagram к HYBOTE', title: 'Подключение к HYBOTE',
      introEmail: 'Предоставьте HYBOTE доступ к почтовому ящику, в который поступают запросы клиентов. Вы входите напрямую у своего провайдера и можете отозвать доступ в любой момент.',
      introInstagram: 'Авторизуйте HYBOTE через официальный диалог Meta для профессионального аккаунта Instagram вашей компании.',
      intro: 'Предоставьте HYBOTE доступ через официальный вход у вашего провайдера. Вы сохраняете контроль и можете отозвать доступ в любой момент.',
      trustLogin: 'Официальный вход у провайдера', trustPassword: 'HYBOTE никогда не видит ваш пароль', trustRevoke: 'Доступ можно отозвать в любой момент',
      stepsTitle: 'Как это работает', step1Title: 'Выберите провайдера', step1Body: 'Microsoft 365 / Outlook, Google Workspace / Gmail или любой другой почтовый ящик.',
      step2Title: 'Войдите у провайдера', step2Body: 'Вход выполняется напрямую у Microsoft или Google. Для других провайдеров вы вводите данные IMAP/SMTP вашего ящика.',
      step3Title: 'Готово', step3Body: 'HYBOTE сохраняет только отзываемое разрешение на доступ и выполняет техническую активацию.',
      prereqTitle: 'Перед началом', prereq1: 'Доступ к рабочему почтовому ящику, в который поступают запросы клиентов', prereq2: 'Microsoft 365: может потребоваться одобрение IT-администратора', prereq3: 'Другие провайдеры: данные IMAP и SMTP и пароль приложения',
      gateTitle: 'Пожалуйста, используйте вашу персональную ссылку-приглашение', gateBody: 'Эту страницу можно открыть только по персональной ссылке, которую вам отправила HYBOTE. Если ссылка истекла, мы с радостью отправим новую.', gateAction: 'Запросить новую ссылку',
      providersTitle: 'Подключить почтовый ящик', providersIntro: 'Выберите провайдера почтового ящика для',
      provMicrosoft: 'Microsoft 365 / Outlook', provMicrosoftSub: 'Вход через аккаунт Microsoft', provGoogle: 'Google Workspace / Gmail', provGoogleSub: 'Вход через аккаунт Google', provImap: 'Другой провайдер', provImapSub: 'IMAP и SMTP с паролем приложения',
      finePrintEmail: 'Вы входите напрямую у своего провайдера. HYBOTE получает только отзываемое разрешение на доступ к этому ящику.',
      imapTitle: 'Данные почтового ящика', imapIntro: 'Введите настройки IMAP и SMTP вашего ящика. Используйте пароль приложения, если провайдер его предлагает.',
      addressLabel: 'Адрес почтового ящика', userLabel: 'Имя пользователя', userHint: '(обычно адрес)', passwordLabel: 'Пароль / пароль приложения', imapHostLabel: 'Сервер IMAP', imapPortLabel: 'Порт IMAP', smtpHostLabel: 'Сервер SMTP', smtpPortLabel: 'Порт SMTP', tlsLabel: 'Зашифрованное соединение (SSL/TLS, рекомендуется)',
      authority: 'Я уполномочен(а) подключить этот почтовый ящик для указанной выше компании.', privacyPrefix: 'Я принимаю', privacyLink: 'Политику конфиденциальности', privacySuffix: 'и обработку данных подключения.',
      connectImap: 'Проверить и подключить', connecting: 'Подключение …', backToProviders: 'Назад к выбору провайдера',
      detectFound: 'Настройки сервера для {label} заполнены. Пожалуйста, коротко проверьте их.', detectAppPassword: 'Этот провайдер требует пароль приложения из настроек аккаунта, а не ваш обычный пароль.', detectMicrosoft: 'Этот почтовый ящик работает на Microsoft. Вернитесь назад и выберите «Microsoft 365 / Outlook» – там пароль приложения не нужен.',
      igPendingTitle: 'Подключение Instagram активируется', igPendingBody: 'Meta в настоящее время проверяет разрешения Instagram для HYBOTE. Ваша персональная ссылка остаётся действительной: как только одобрение будет получено, эта страница проведёт вас через подключение. Мы сообщим вам.',
      igTitle: 'Подключить Instagram', igIntro: 'Авторизуйте HYBOTE для профессионального аккаунта Instagram вашей компании.', igConnectButton: 'Подключить через Instagram', igOpenInbox: 'Открыть живые диалоги', igAccountLabel: 'Аккаунт Instagram', igSuccessTitle: 'Instagram подключён', igSuccessBody: 'Ваш аккаунт Instagram надёжно подключён к HYBOTE. Теперь мы выполним техническую активацию.',
      igInboxTitle: 'Живые диалоги · Instagram Direct', igInboxSub: 'Входящие сообщения и ответы, связанные по ветке диалога', igWebhookLive: 'Webhook активен · Автосинхронизация', igRefresh: 'Обновить', igEmptyTitle: 'Ожидание входящих сообщений Instagram Direct', igEmptyBody: 'Этот аккаунт подписан на webhook сообщений. Отправьте личное сообщение на подключённый аккаунт Instagram, чтобы увидеть диалог здесь в реальном времени.', igThreadsLabel: 'Диалоги', igThreadTitle: 'Ветка диалога', igThreadIdLabel: 'ID ветки:', igMsgCountOne: '1 сообщение', igMsgCountMany: '{n} сообщ.', igRoleInbound: 'Клиент · Входящее DM (Webhook)', igRoleAssistant: 'Ассистент HYBOTE · Send API', igRoleOwner: 'Владелец · Приложение Instagram (Echo)', igNewReplyBadge: 'Новый ответ', igInboxError: 'Не удалось загрузить диалоги. Повторная попытка …',
      igStep1Title: 'Начните подключение', igStep1Body: 'Нажмите на этой странице «Подключить через Instagram».', igStep2Title: 'Войдите в Instagram', igStep2Body: 'Вы входите напрямую в Instagram с профессиональным аккаунтом вашей компании и разрешаете доступ. Аккаунт Facebook не нужен.', igPrereq1: 'Профессиональный аккаунт Instagram (бизнес или автор)', igPrereq2: 'Данные для входа в этот аккаунт Instagram', igPrereq3: 'Аккаунт и страница Facebook не нужны',
      successTitle: 'Почтовый ящик подключён', successBody: 'Разрешение на доступ безопасно передано HYBOTE. Теперь мы выполним техническую активацию.', alreadyConnected: 'Этот почтовый ящик уже подключён к HYBOTE. Больше ничего делать не нужно.',
      provider: 'Провайдер', address: 'Почтовый ящик', connectedAt: 'Подключено', backHome: 'Назад к HYBOTE', support: 'Нужна помощь?', terms: 'Условия', deletion: 'Удаление данных',
      invalidForm: 'Пожалуйста, заполните все поля и подтвердите оба пункта.', sessionFailed: 'Не удалось начать защищённую сессию. Пожалуйста, перезагрузите страницу.',
      imapFailed: 'Вход по IMAP не удался. Проверьте сервер, порт, имя пользователя и пароль приложения.', smtpFailed: 'Вход по SMTP не удался. Проверьте сервер SMTP и порт.',
      serverError: 'Не удалось безопасно сохранить подключение. Попробуйте ещё раз или свяжитесь с HYBOTE.', oauthDenied: 'Вход был отменён. Ничего не изменено.', oauthFailed: 'Провайдер не смог завершить вход. Попробуйте ещё раз или свяжитесь с HYBOTE.',
      stateInvalid: 'Сессия входа истекла. Пожалуйста, начните заново с этой страницы.', providerNotAllowed: 'Этот провайдер не включён для вашего приглашения. Свяжитесь с HYBOTE.', notConfigured: 'Этот провайдер пока недоступен. Свяжитесь с HYBOTE.',
      tooManyAttempts: 'Слишком много попыток. Подождите несколько минут.', inviteInvalid: 'Ваша ссылка-приглашение больше недействительна. Запросите новую у HYBOTE.', igNotEnabled: 'Подключение Instagram ещё не активировано.'
    },
    fr: {
      dir: 'ltr', titlePage: 'HYBOTE – Connexion', eyebrow: 'Connexion sécurisée du compte',
      titleEmail: 'Connecter votre messagerie à HYBOTE', titleInstagram: 'Connecter Instagram à HYBOTE', title: 'Se connecter à HYBOTE',
      introEmail: 'Accordez à HYBOTE l’accès à la boîte mail qui reçoit vos demandes clients. Vous vous connectez directement chez votre fournisseur et pouvez révoquer l’accès à tout moment.',
      introInstagram: 'Autorisez HYBOTE via la boîte de dialogue officielle de Meta pour le compte Instagram professionnel de votre entreprise.',
      intro: 'Accordez l’accès à HYBOTE via la connexion officielle de votre fournisseur. Vous gardez le contrôle et pouvez révoquer l’accès à tout moment.',
      trustLogin: 'Connexion officielle du fournisseur', trustPassword: 'HYBOTE ne voit jamais votre mot de passe', trustRevoke: 'Accès révocable à tout moment',
      stepsTitle: 'Comment ça marche', step1Title: 'Choisissez votre fournisseur', step1Body: 'Microsoft 365 / Outlook, Google Workspace / Gmail ou toute autre boîte mail.',
      step2Title: 'Connectez-vous chez votre fournisseur', step2Body: 'La connexion se fait directement chez Microsoft ou Google. Pour les autres fournisseurs, saisissez les paramètres IMAP/SMTP de votre boîte.',
      step3Title: 'Terminé', step3Body: 'HYBOTE n’enregistre qu’une autorisation d’accès révocable et finalise l’activation technique.',
      prereqTitle: 'Avant de commencer', prereq1: 'Accès à la boîte mail professionnelle qui reçoit les demandes clients', prereq2: 'Microsoft 365 : votre administrateur IT devra peut-être approuver l’accès', prereq3: 'Autres fournisseurs : paramètres IMAP et SMTP et un mot de passe d’application',
      gateTitle: 'Veuillez utiliser votre lien d’invitation personnel', gateBody: 'Cette page ne peut être ouverte qu’avec le lien personnel que HYBOTE vous a envoyé. Si votre lien a expiré, nous vous en enverrons volontiers un nouveau.', gateAction: 'Demander un nouveau lien',
      providersTitle: 'Connecter votre boîte mail', providersIntro: 'Choisissez le fournisseur de la boîte mail pour',
      provMicrosoft: 'Microsoft 365 / Outlook', provMicrosoftSub: 'Connexion avec votre compte Microsoft', provGoogle: 'Google Workspace / Gmail', provGoogleSub: 'Connexion avec votre compte Google', provImap: 'Autre fournisseur', provImapSub: 'IMAP et SMTP avec un mot de passe d’application',
      finePrintEmail: 'Vous vous connectez directement chez votre fournisseur. HYBOTE ne reçoit qu’une autorisation d’accès révocable pour cette boîte.',
      imapTitle: 'Paramètres de la boîte mail', imapIntro: 'Saisissez les paramètres IMAP et SMTP de votre boîte. Utilisez un mot de passe d’application si votre fournisseur en propose.',
      addressLabel: 'Adresse de la boîte', userLabel: 'Nom d’utilisateur', userHint: '(généralement l’adresse)', passwordLabel: 'Mot de passe / mot de passe d’application', imapHostLabel: 'Serveur IMAP', imapPortLabel: 'Port IMAP', smtpHostLabel: 'Serveur SMTP', smtpPortLabel: 'Port SMTP', tlsLabel: 'Connexion chiffrée (SSL/TLS, recommandé)',
      authority: 'Je suis autorisé(e) à connecter cette boîte mail pour l’entreprise indiquée ci-dessus.', privacyPrefix: 'J’accepte la', privacyLink: 'Politique de confidentialité', privacySuffix: 'et le traitement des données de connexion.',
      connectImap: 'Vérifier et connecter', connecting: 'Connexion …', backToProviders: 'Retour au choix du fournisseur',
      detectFound: 'Paramètres du serveur pour {label} renseignés. Veuillez les vérifier rapidement.', detectAppPassword: 'Ce fournisseur exige un mot de passe d’application issu des paramètres de votre compte, pas votre mot de passe habituel.', detectMicrosoft: 'Cette boîte fonctionne avec Microsoft. Revenez en arrière et choisissez « Microsoft 365 / Outlook » – sans mot de passe d’application.',
      igPendingTitle: 'La connexion Instagram est en cours d’activation', igPendingBody: 'Meta examine actuellement les autorisations Instagram pour HYBOTE. Votre lien personnel reste valable : dès que l’autorisation sera accordée, cette page vous guidera dans la connexion. Nous vous tiendrons informé.',
      igTitle: 'Connecter Instagram', igIntro: 'Autorisez HYBOTE pour le compte Instagram professionnel de votre entreprise.', igConnectButton: 'Se connecter avec Instagram', igOpenInbox: 'Voir les conversations en direct', igAccountLabel: 'Compte Instagram', igSuccessTitle: 'Instagram connecté', igSuccessBody: 'Votre compte Instagram est connecté en toute sécurité à HYBOTE. Nous finalisons maintenant l’activation technique.',
      igInboxTitle: 'Conversations en direct · Instagram Direct', igInboxSub: 'Messages entrants et réponses liés par fil de conversation', igWebhookLive: 'Webhook actif · Synchro en direct', igRefresh: 'Actualiser', igEmptyTitle: 'En attente de messages Instagram Direct', igEmptyBody: 'Ce compte est abonné au webhook de messages. Envoyez un message direct au compte Instagram connecté pour voir le fil se mettre à jour ici en temps réel.', igThreadsLabel: 'Conversations', igThreadTitle: 'Fil de conversation', igThreadIdLabel: 'ID du fil :', igMsgCountOne: '1 message', igMsgCountMany: '{n} messages', igRoleInbound: 'Client · Message entrant (Webhook)', igRoleAssistant: 'Assistant HYBOTE · Send API', igRoleOwner: 'Propriétaire · App Instagram (Écho)', igNewReplyBadge: 'Nouvelle réponse', igInboxError: 'Impossible de charger les conversations pour le moment. Nouvelle tentative …',
      igStep1Title: 'Lancer la connexion', igStep1Body: 'Cliquez sur « Se connecter avec Instagram » sur cette page.', igStep2Title: 'Se connecter à Instagram', igStep2Body: 'Vous vous connectez directement sur Instagram avec le compte professionnel de votre entreprise et autorisez l’accès. Aucun compte Facebook n’est nécessaire.', igPrereq1: 'Un compte Instagram professionnel (entreprise ou créateur)', igPrereq2: 'Les identifiants de ce compte Instagram', igPrereq3: 'Aucun compte ni page Facebook nécessaire',
      successTitle: 'Boîte mail connectée', successBody: 'L’autorisation d’accès a été transmise en toute sécurité à HYBOTE. Nous finalisons maintenant l’activation technique.', alreadyConnected: 'Cette boîte mail est déjà connectée à HYBOTE. Rien d’autre à faire.',
      provider: 'Fournisseur', address: 'Boîte mail', connectedAt: 'Connecté', backHome: 'Retour à HYBOTE', support: 'Besoin d’aide ?', terms: 'CGV', deletion: 'Suppression des données',
      invalidForm: 'Veuillez remplir tous les champs et cocher les deux confirmations.', sessionFailed: 'La session sécurisée n’a pas pu démarrer. Veuillez recharger la page.',
      imapFailed: 'La connexion IMAP a échoué. Vérifiez le serveur, le port, le nom d’utilisateur et le mot de passe d’application.', smtpFailed: 'La connexion SMTP a échoué. Vérifiez le serveur SMTP et le port.',
      serverError: 'La connexion n’a pas pu être enregistrée en toute sécurité. Réessayez ou contactez HYBOTE.', oauthDenied: 'La connexion a été annulée. Aucune modification n’a été effectuée.', oauthFailed: 'Le fournisseur n’a pas pu finaliser la connexion. Réessayez ou contactez HYBOTE.',
      stateInvalid: 'La session de connexion a expiré. Veuillez recommencer depuis cette page.', providerNotAllowed: 'Ce fournisseur n’est pas activé pour votre invitation. Veuillez contacter HYBOTE.', notConfigured: 'Ce fournisseur n’est pas encore disponible. Veuillez contacter HYBOTE.',
      tooManyAttempts: 'Trop de tentatives. Veuillez patienter quelques minutes.', inviteInvalid: 'Votre lien d’invitation n’est plus valable. Veuillez demander un nouveau lien à HYBOTE.', igNotEnabled: 'La connexion Instagram n’est pas encore activée.'
    }
  };

  // Antwortfeld (14.12.2026): Texte fuer Live-Ansicht direkt von Instagram und „Send reply“.
  const igReplyTexts = {
    en: {
      igConnectedAccount: 'Connected Instagram account', igLivePill: 'Live · Instagram API', igInboxSubLive: 'Read your Instagram Direct conversations and reply from HYBOTE',
      igEmptyLiveBody: 'No conversations yet. Send a Direct message to the connected account. It appears here within a few seconds and you can reply right away.',
      igRoleCustomer: 'Customer · Instagram Direct', igRoleOwnerLive: 'Your account · sent in Instagram', igRoleHybote: 'You · sent from HYBOTE (Instagram Send API)',
      igReplyingAs: 'Replying as {account} to {to}', igWindowOpen: 'Reply window open until {time}',
      igWindowClosed: 'Instagram allows replies only within 24 hours of the customer’s last message. Please reply in the Instagram app.',
      igReplyPlaceholder: 'Write a reply …', igSendReply: 'Send reply', igSending: 'Sending …', igReplySent: 'Sent. The reply is now in the customer’s Instagram inbox.', igSendHint: 'Ctrl + Enter to send',
      igErrWindow: 'The 24-hour reply window has closed. Please reply in the Instagram app.', igErrReauth: 'Please reconnect Instagram to reply from here.',
      igErrUnknown: 'It is unclear whether the reply was sent. Please check Instagram before sending again.', igErrTooLong: 'The reply can have at most 1000 characters.',
      igErrEmpty: 'Please write a reply first.', igErrThread: 'This conversation could not be found. Please refresh.',
      igErrPermission: 'Instagram did not allow this reply (missing permission). Please reconnect Instagram.', igErrBusy: 'Instagram is busy right now. Please try again in a minute.',
      igErrSend: 'The reply could not be sent. Please try again.', igReauthBody: 'To read and reply to conversations here, please reconnect Instagram once.', igReauthButton: 'Reconnect Instagram'
    },
    de: {
      igConnectedAccount: 'Verbundenes Instagram-Konto', igLivePill: 'Live · Instagram-API', igInboxSubLive: 'Instagram-Direktnachrichten lesen und direkt aus HYBOTE antworten',
      igEmptyLiveBody: 'Noch keine Gespräche. Senden Sie eine Direktnachricht an das verbundene Konto. Sie erscheint hier nach wenigen Sekunden und Sie können sofort antworten.',
      igRoleCustomer: 'Kunde · Instagram Direct', igRoleOwnerLive: 'Ihr Konto · in Instagram gesendet', igRoleHybote: 'Sie · aus HYBOTE gesendet (Instagram Send API)',
      igReplyingAs: 'Antwort als {account} an {to}', igWindowOpen: 'Antworten möglich bis {time}',
      igWindowClosed: 'Instagram erlaubt Antworten nur innerhalb von 24 Stunden nach der letzten Kundennachricht. Bitte in der Instagram-App antworten.',
      igReplyPlaceholder: 'Antwort schreiben …', igSendReply: 'Antwort senden', igSending: 'Wird gesendet …', igReplySent: 'Gesendet. Die Antwort ist jetzt im Instagram-Postfach des Kunden.', igSendHint: 'Strg + Enter zum Senden',
      igErrWindow: 'Das 24-Stunden-Fenster ist geschlossen. Bitte in der Instagram-App antworten.', igErrReauth: 'Bitte Instagram neu verbinden, um von hier zu antworten.',
      igErrUnknown: 'Unklar, ob die Antwort gesendet wurde. Bitte erst in Instagram nachsehen, bevor Sie erneut senden.', igErrTooLong: 'Die Antwort darf höchstens 1000 Zeichen haben.',
      igErrEmpty: 'Bitte zuerst eine Antwort schreiben.', igErrThread: 'Dieses Gespräch wurde nicht gefunden. Bitte aktualisieren.',
      igErrPermission: 'Instagram hat die Antwort nicht erlaubt (fehlende Berechtigung). Bitte Instagram neu verbinden.', igErrBusy: 'Instagram ist gerade ausgelastet. Bitte in einer Minute erneut versuchen.',
      igErrSend: 'Die Antwort konnte nicht gesendet werden. Bitte erneut versuchen.', igReauthBody: 'Um Gespräche hier zu lesen und zu beantworten, verbinden Sie Instagram bitte einmal neu.', igReauthButton: 'Instagram neu verbinden'
    },
    ar: {
      igConnectedAccount: 'حساب إنستغرام المتصل', igLivePill: 'مباشر · Instagram API', igInboxSubLive: 'اقرأوا محادثات إنستغرام المباشرة وردّوا عليها من HYBOTE',
      igEmptyLiveBody: 'لا توجد محادثات بعد. أرسلوا رسالة مباشرة إلى الحساب المتصل، وستظهر هنا خلال ثوانٍ ويمكنكم الرد فوراً.',
      igRoleCustomer: 'العميل · رسالة إنستغرام', igRoleOwnerLive: 'حسابكم · أُرسلت من إنستغرام', igRoleHybote: 'أنتم · أُرسلت من HYBOTE (Instagram Send API)',
      igReplyingAs: 'الرد باسم {account} إلى {to}', igWindowOpen: 'يمكن الرد حتى {time}',
      igWindowClosed: 'يسمح إنستغرام بالرد فقط خلال 24 ساعة من آخر رسالة للعميل. يرجى الرد من تطبيق إنستغرام.',
      igReplyPlaceholder: 'اكتبوا رداً …', igSendReply: 'إرسال الرد', igSending: 'جارٍ الإرسال …', igReplySent: 'تم الإرسال. الرد موجود الآن في صندوق رسائل العميل على إنستغرام.', igSendHint: 'Ctrl + Enter للإرسال',
      igErrWindow: 'انتهت مهلة الـ 24 ساعة للرد. يرجى الرد من تطبيق إنستغرام.', igErrReauth: 'يرجى إعادة ربط إنستغرام للرد من هنا.',
      igErrUnknown: 'من غير الواضح ما إذا تم إرسال الرد. يرجى التحقق في إنستغرام قبل الإرسال مرة أخرى.', igErrTooLong: 'يجب ألا يتجاوز الرد 1000 حرف.',
      igErrEmpty: 'يرجى كتابة رد أولاً.', igErrThread: 'تعذر العثور على هذه المحادثة. يرجى التحديث.',
      igErrPermission: 'لم يسمح إنستغرام بهذا الرد (صلاحية مفقودة). يرجى إعادة ربط إنستغرام.', igErrBusy: 'إنستغرام مشغول حالياً. يرجى المحاولة بعد دقيقة.',
      igErrSend: 'تعذر إرسال الرد. يرجى المحاولة مرة أخرى.', igReauthBody: 'لقراءة المحادثات والرد عليها هنا، يرجى إعادة ربط إنستغرام مرة واحدة.', igReauthButton: 'إعادة ربط إنستغرام'
    },
    ru: {
      igConnectedAccount: 'Подключённый аккаунт Instagram', igLivePill: 'Онлайн · Instagram API', igInboxSubLive: 'Читайте диалоги Instagram Direct и отвечайте прямо из HYBOTE',
      igEmptyLiveBody: 'Диалогов пока нет. Отправьте личное сообщение на подключённый аккаунт: оно появится здесь через несколько секунд, и вы сможете сразу ответить.',
      igRoleCustomer: 'Клиент · Instagram Direct', igRoleOwnerLive: 'Ваш аккаунт · отправлено в Instagram', igRoleHybote: 'Вы · отправлено из HYBOTE (Instagram Send API)',
      igReplyingAs: 'Ответ от {account} для {to}', igWindowOpen: 'Ответить можно до {time}',
      igWindowClosed: 'Instagram разрешает отвечать только в течение 24 часов после последнего сообщения клиента. Пожалуйста, ответьте в приложении Instagram.',
      igReplyPlaceholder: 'Напишите ответ …', igSendReply: 'Отправить ответ', igSending: 'Отправка …', igReplySent: 'Отправлено. Ответ уже во входящих клиента в Instagram.', igSendHint: 'Ctrl + Enter для отправки',
      igErrWindow: '24-часовое окно для ответа закрыто. Пожалуйста, ответьте в приложении Instagram.', igErrReauth: 'Пожалуйста, переподключите Instagram, чтобы отвечать отсюда.',
      igErrUnknown: 'Неясно, был ли отправлен ответ. Проверьте Instagram, прежде чем отправлять снова.', igErrTooLong: 'Ответ может содержать не более 1000 символов.',
      igErrEmpty: 'Сначала напишите ответ.', igErrThread: 'Этот диалог не найден. Пожалуйста, обновите страницу.',
      igErrPermission: 'Instagram не разрешил этот ответ (нет разрешения). Пожалуйста, переподключите Instagram.', igErrBusy: 'Instagram сейчас перегружен. Попробуйте через минуту.',
      igErrSend: 'Не удалось отправить ответ. Попробуйте ещё раз.', igReauthBody: 'Чтобы читать диалоги и отвечать здесь, пожалуйста, один раз переподключите Instagram.', igReauthButton: 'Переподключить Instagram'
    },
    fr: {
      igConnectedAccount: 'Compte Instagram connecté', igLivePill: 'En direct · API Instagram', igInboxSubLive: 'Lisez vos conversations Instagram Direct et répondez depuis HYBOTE',
      igEmptyLiveBody: 'Aucune conversation pour le moment. Envoyez un message direct au compte connecté : il apparaît ici en quelques secondes et vous pouvez répondre immédiatement.',
      igRoleCustomer: 'Client · Instagram Direct', igRoleOwnerLive: 'Votre compte · envoyé depuis Instagram', igRoleHybote: 'Vous · envoyé depuis HYBOTE (Instagram Send API)',
      igReplyingAs: 'Réponse en tant que {account} à {to}', igWindowOpen: 'Réponse possible jusqu’au {time}',
      igWindowClosed: 'Instagram n’autorise les réponses que dans les 24 heures suivant le dernier message du client. Veuillez répondre dans l’application Instagram.',
      igReplyPlaceholder: 'Écrire une réponse …', igSendReply: 'Envoyer la réponse', igSending: 'Envoi …', igReplySent: 'Envoyé. La réponse se trouve maintenant dans la messagerie Instagram du client.', igSendHint: 'Ctrl + Entrée pour envoyer',
      igErrWindow: 'Le délai de réponse de 24 heures est dépassé. Veuillez répondre dans l’application Instagram.', igErrReauth: 'Veuillez reconnecter Instagram pour répondre depuis cette page.',
      igErrUnknown: 'Impossible de savoir si la réponse a été envoyée. Vérifiez Instagram avant de renvoyer.', igErrTooLong: 'La réponse ne peut pas dépasser 1000 caractères.',
      igErrEmpty: 'Veuillez d’abord écrire une réponse.', igErrThread: 'Cette conversation est introuvable. Veuillez actualiser.',
      igErrPermission: 'Instagram n’a pas autorisé cette réponse (autorisation manquante). Veuillez reconnecter Instagram.', igErrBusy: 'Instagram est momentanément surchargé. Réessayez dans une minute.',
      igErrSend: 'La réponse n’a pas pu être envoyée. Veuillez réessayer.', igReauthBody: 'Pour lire et répondre aux conversations ici, veuillez reconnecter Instagram une fois.', igReauthButton: 'Reconnecter Instagram'
    }
  };
  Object.keys(igReplyTexts).forEach((lang) => { Object.assign(translations[lang], igReplyTexts[lang]); });

  const ERROR_KEYS = {
    INVITE_INVALID: 'inviteInvalid', INVITE_CHANNEL_MISMATCH: 'inviteInvalid', PROVIDER_NOT_ALLOWED: 'providerNotAllowed',
    NOT_CONFIGURED: 'notConfigured', TOO_MANY_ATTEMPTS: 'tooManyAttempts', OAUTH_DENIED: 'oauthDenied', OAUTH_FAILED: 'oauthFailed',
    STATE_INVALID: 'stateInvalid', SERVER_ERROR: 'serverError', IMAP_FAILED: 'imapFailed', SMTP_FAILED: 'smtpFailed',
    INVALID_FORM: 'invalidForm', CSRF_VALIDATION_FAILED: 'sessionFailed', SESSION_FAILED: 'sessionFailed', INSTAGRAM_NOT_ENABLED: 'igNotEnabled', METHOD_NOT_ALLOWED: 'serverError'
  };
  const PROVIDER_LABELS = { microsoft: 'provMicrosoft', google: 'provGoogle', imap: 'provImap' };
  const IG_TYPE_LABELS = { BUSINESS: 'Business', MEDIA_CREATOR: 'Creator' };

  const params = new URLSearchParams(window.location.search);
  const inviteToken = params.get('invite') || '';
  const state = { language: 'en', invite: null, flags: {}, csrfToken: '' };
  const $ = (id) => document.getElementById(id);
  const t = (key) => (translations[state.language] && translations[state.language][key]) || translations.en[key] || key;

  function applyLanguage(language) {
    state.language = translations[language] ? language : 'en';
    const dict = translations[state.language];
    document.documentElement.lang = state.language;
    document.documentElement.dir = dict.dir;
    document.title = dict.titlePage;
    document.querySelectorAll('[data-i18n]').forEach((el) => { const key = el.dataset.i18n; if (dict[key]) el.textContent = dict[key]; });
    document.querySelectorAll('.lang-pill').forEach((pill) => pill.classList.toggle('active', pill.dataset.setLang === state.language));
    document.querySelectorAll('[data-legal], #privacy-link').forEach((link) => {
      const url = new URL(link.getAttribute('href'), window.location.origin); url.searchParams.set('lang', state.language); link.setAttribute('href', url.pathname + url.search);
    });
    applyChannelTexts();
  }

  function applyChannelTexts() {
    const channel = state.invite ? state.invite.channel : '';
    if (channel === 'email') { $('page-title').textContent = t('titleEmail'); document.querySelector('.intro-copy').textContent = t('introEmail'); }
    else if (channel === 'instagram') {
      $('page-title').textContent = t('titleInstagram'); document.querySelector('.intro-copy').textContent = t('introInstagram');
      // Schritte und Voraussetzungen der Seitenspalte gelten sonst dem Postfach (31.10.2026).
      ['step1Title', 'step1Body', 'step2Title', 'step2Body', 'prereq1', 'prereq2', 'prereq3', 'successTitle', 'successBody'].forEach((key) => {
        document.querySelectorAll(`[data-i18n="${key}"]`).forEach((el) => { el.textContent = t(`ig${key[0].toUpperCase()}${key.slice(1)}`); });
      });
    }
  }

  function showView(id) {
    ['gate-view', 'providers-view', 'imap-view', 'instagram-pending-view', 'instagram-view', 'success-view'].forEach((v) => { $(v).hidden = v !== id; });
  }
  function showError(box, code) { box.textContent = t(ERROR_KEYS[code] || 'serverError'); box.hidden = false; }
  function clearError(box) { box.hidden = true; box.textContent = ''; }

  async function fetchJson(url, options) {
    const response = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json', ...(options && options.headers ? options.headers : {}) }, ...(options || {}) });
    const payload = await response.json().catch(() => ({}));
    return { ok: response.ok, payload };
  }

  async function loadInvite() {
    if (!inviteToken) return null;
    const { ok, payload } = await fetchJson(`/api/connect/invite?token=${encodeURIComponent(inviteToken)}`);
    if (!ok || !payload.ok) return null;
    state.flags = payload.flags || {};
    return payload.invite;
  }

  async function loadStatus() {
    const { ok, payload } = await fetchJson(`/api/connect/status?token=${encodeURIComponent(inviteToken)}`);
    return ok && payload.ok ? payload : null;
  }

  // Von hier gesendete Nachrichten (Kennung aus der Send API) bleiben fuer die Sitzung als „aus HYBOTE gesendet“ markiert.
  const SENT_KEY = 'hybote_ig_sent';
  function loadSentIds() {
    try { return new Set(JSON.parse(window.sessionStorage.getItem(SENT_KEY) || '[]').filter((v) => typeof v === 'string')); } catch (_error) { return new Set(); }
  }
  function saveSentIds() {
    try { window.sessionStorage.setItem(SENT_KEY, JSON.stringify(Array.from(igState.sentIds).slice(-200))); } catch (_error) { /* privates Fenster */ }
  }
  const igState = {
    threads: [], selectedThreadId: '', seenKeys: null, newKeys: new Set(), pollTimer: null, account: null,
    mode: 'history', replyEnabled: false, reauth: false, drafts: {}, composerThread: '', pending: [], sentIds: loadSentIds(),
    sending: false, stickBottom: false, lastActivity: Date.now(), busyUntil: 0, loading: null
  };
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');

  function renderSummary(status) {
    const summary = $('connection-summary');
    const rows = [];
    if (status && status.igAccount) rows.push([t('igAccountLabel'), `@${status.igAccount}${status.igType ? ` (${IG_TYPE_LABELS[status.igType] || status.igType})` : ''}`, 'ltr']);
    if (status && status.provider) rows.push([t('provider'), t(PROVIDER_LABELS[status.provider] || 'provImap'), 'auto']);
    if (status && status.address) rows.push([t('address'), status.address, 'ltr']);
    if (status && status.connectedAt) rows.push([t('connectedAt'), new Intl.DateTimeFormat(state.language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(status.connectedAt)), 'auto']);
    summary.replaceChildren(...rows.map(([label, value, direction]) => {
      const row = document.createElement('div'); const dt = document.createElement('dt'); const dd = document.createElement('dd');
      dt.textContent = label; dd.textContent = value; if (direction === 'ltr') dd.dir = 'ltr'; row.append(dt, dd); return row;
    }));
    summary.hidden = rows.length === 0;
  }

  function showSuccess(status, already) {
    renderSummary(status);
    // Instagram hat eigene Erfolgstexte (31.10.2026), sonst stand dort „Postfach verbunden“.
    const instagram = state.invite && state.invite.channel === 'instagram';
    $('success-body').textContent = instagram ? t('igSuccessBody') : already ? t('alreadyConnected') : t('successBody');
    $('ig-inbox').hidden = !instagram;
    document.querySelector('.connect-grid').classList.toggle('connect-grid--inbox', Boolean(instagram));
    $('success-view').classList.toggle('result-view--inbox', Boolean(instagram));
    showView('success-view');
    if (instagram) startIgInboxPolling();
  }

  function formatIgTime(iso) {
    if (!iso) return '';
    const raw = String(iso).trim();
    let ms = NaN;
    if (/^\d{10,13}$/.test(raw)) {
      const num = Number(raw);
      ms = raw.length <= 10 ? num * 1000 : num;
    } else {
      ms = Date.parse(raw);
    }
    if (!Number.isFinite(ms)) return '';
    return new Intl.DateTimeFormat(state.language, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(ms));
  }

  function formatMsgCount(count) {
    return count === 1 ? t('igMsgCountOne') : t('igMsgCountMany').replace('{n}', String(count));
  }

  function roleBadgeText(role) {
    const live = igState.mode === 'live';
    if (role === 'hybote') return t('igRoleHybote');
    if (role === 'assistant') return t('igRoleAssistant');
    if (role === 'owner') return live ? t('igRoleOwnerLive') : t('igRoleOwner');
    return live ? t('igRoleCustomer') : t('igRoleInbound');
  }

  // Nachrichten eines Gespraechs fuer die Anzeige: eigene Sendungen aus HYBOTE kennzeichnen, gerade gesendete
  // (noch nicht von Instagram zurueckgemeldete) Nachrichten anhaengen.
  function threadMessages(thread) {
    const list = (thread.messages || []).map((msg) => (msg.role !== 'inbound' && igState.sentIds.has(msg.id) ? { ...msg, role: 'hybote' } : msg));
    const pending = igState.pending.filter((p) => p.threadId === thread.threadId);
    return pending.length ? list.concat(pending.map((p) => ({ id: p.id, role: 'hybote', text: p.text, createdAt: p.createdAt }))) : list;
  }

  function renderInboxChrome() {
    const acc = igState.account;
    const name = acc && acc.username ? `@${acc.username}${acc.accountType ? ` (${IG_TYPE_LABELS[acc.accountType] || acc.accountType})` : ''}` : '';
    $('ig-account-name').textContent = name;
    $('ig-account-line').hidden = !name;
    const live = igState.mode === 'live';
    $('ig-live-text').textContent = live ? t('igLivePill') : t('igWebhookLive');
    $('ig-inbox-sub').textContent = live ? t('igInboxSubLive') : t('igInboxSub');
    const emptyBody = document.querySelector('#ig-inbox-empty p');
    if (emptyBody) emptyBody.textContent = live ? t('igEmptyLiveBody') : t('igEmptyBody');
    $('ig-reauth').hidden = !igState.reauth;
  }

  function replyWindowOpen(thread) {
    const until = Date.parse((thread && thread.replyUntil) || '');
    return Boolean(thread && thread.recipientId) && Number.isFinite(until) && until > Date.now();
  }

  function setReplyStatus(kind, text) {
    const box = $('ig-reply-status');
    box.textContent = text || '';
    box.className = `ig-reply-status${kind ? ` is-${kind}` : ''}`;
    box.hidden = !text;
  }

  function updateReplyCounter() {
    const n = Array.from($('ig-reply-text').value).length;
    const counter = $('ig-reply-counter');
    counter.textContent = `${n} / 1000`;
    counter.classList.toggle('is-over', n > 1000);
  }

  function setSendLoading(loading) {
    const button = $('ig-send-btn');
    button.classList.toggle('loading', loading);
    button.querySelector('.button-label').textContent = loading ? t('igSending') : t('igSendReply');
  }

  function renderComposer(thread) {
    const form = $('ig-composer');
    const show = igState.replyEnabled && Boolean(thread);
    form.hidden = !show;
    if (!show) return;
    const textarea = $('ig-reply-text');
    if (igState.composerThread !== thread.threadId) {
      if (igState.composerThread) igState.drafts[igState.composerThread] = textarea.value;
      textarea.value = igState.drafts[thread.threadId] || '';
      igState.composerThread = thread.threadId;
      setReplyStatus('', '');
    }
    const account = igState.account && igState.account.username ? `@${igState.account.username}` : 'HYBOTE';
    $('ig-composer-as').textContent = t('igReplyingAs').replace('{account}', account).replace('{to}', thread.label);
    const open = replyWindowOpen(thread);
    $('ig-composer-window').textContent = open ? t('igWindowOpen').replace('{time}', formatIgTime(thread.replyUntil)) : '';
    $('ig-composer-closed').textContent = open ? '' : t('igWindowClosed');
    $('ig-composer-closed').hidden = open;
    textarea.disabled = !open || igState.sending;
    textarea.placeholder = t('igReplyPlaceholder');
    textarea.setAttribute('aria-label', t('igReplyPlaceholder'));
    $('ig-send-btn').disabled = !open || igState.sending;
    $('ig-send-hint').textContent = isMac ? t('igSendHint').replace('Ctrl', '⌘') : t('igSendHint');
    updateReplyCounter();
  }

  function renderIgInbox() {
    renderInboxChrome();
    const threads = igState.threads;
    const emptyBox = $('ig-inbox-empty');
    const grid = $('ig-inbox-grid');
    if (!threads.length) {
      emptyBox.hidden = false;
      grid.hidden = true;
      return;
    }
    emptyBox.hidden = true;
    grid.hidden = false;

    if (!threads.some((th) => th.threadId === igState.selectedThreadId)) {
      igState.selectedThreadId = threads[0].threadId;
    }
    const activeThread = threads.find((th) => th.threadId === igState.selectedThreadId) || threads[0];

    const listEl = $('ig-thread-list');
    listEl.replaceChildren(...threads.map((thread) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ig-thread-btn' + (thread.threadId === activeThread.threadId ? ' is-active' : '');
      const top = document.createElement('div');
      top.className = 'ig-thread-btn-top';
      const title = document.createElement('strong');
      title.textContent = thread.label;
      const count = document.createElement('span');
      count.textContent = formatMsgCount(threadMessages(thread).length);
      top.append(title, count);
      const preview = document.createElement('div');
      preview.className = 'ig-thread-preview';
      preview.textContent = thread.preview || '';
      btn.append(top, preview);
      btn.addEventListener('click', () => {
        igState.selectedThreadId = thread.threadId;
        renderIgInbox();
      });
      li.append(btn);
      return li;
    }));

    $('ig-active-title').textContent = `${t('igThreadTitle')} · ${activeThread.label}`;
    $('ig-active-id').textContent = `${t('igThreadIdLabel')} ${activeThread.threadId}`;
    const activeMessages = threadMessages(activeThread);
    $('ig-active-count').textContent = formatMsgCount(activeMessages.length);

    const messagesEl = $('ig-thread-messages');
    const shouldStickBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < 90 || igState.newKeys.size > 0 || igState.stickBottom;
    igState.stickBottom = false;
    messagesEl.replaceChildren(...activeMessages.map((msg) => {
      const key = `${activeThread.threadId}:${msg.id}`;
      const isNew = igState.newKeys.has(key);
      const card = document.createElement('article');
      card.className = `ig-msg ig-msg--${msg.role}${isNew ? ' ig-msg--new' : ''}`;
      const meta = document.createElement('div');
      meta.className = 'ig-msg-meta';
      const badge = document.createElement('span');
      badge.className = 'ig-msg-badge';
      badge.textContent = roleBadgeText(msg.role);
      const rightMeta = document.createElement('span');
      rightMeta.className = 'ig-msg-time';
      if (isNew) {
        const newTag = document.createElement('span');
        newTag.className = 'ig-msg-new-tag';
        newTag.textContent = t('igNewReplyBadge');
        meta.append(badge, newTag, rightMeta);
      } else {
        meta.append(badge, rightMeta);
      }
      rightMeta.textContent = formatIgTime(msg.createdAt);
      const body = document.createElement('p');
      body.className = 'ig-msg-text';
      body.dir = 'auto';
      body.textContent = msg.text;
      card.append(meta, body);
      return card;
    }));
    if (shouldStickBottom) messagesEl.scrollTop = messagesEl.scrollHeight;
    renderComposer(activeThread);
  }

  // Gerade gesendete Nachricht wiedergefunden (gleiche Kennung, sonst gleicher Text kurz nach dem Senden)?
  function reconcilePending(threads) {
    const norm = (v) => String(v || '').replace(/\s+/g, ' ').trim();
    igState.pending = igState.pending.filter((p) => {
      const thread = threads.find((th) => th.threadId === p.threadId);
      const match = thread && (thread.messages || []).find((m) => m.id === p.id
        || (m.role !== 'inbound' && norm(m.text) === norm(p.text) && Math.abs((Date.parse(m.createdAt) || 0) - (Date.parse(p.createdAt) || 0)) < 10 * 60 * 1000));
      if (match) { igState.sentIds.add(match.id); saveSentIds(); return false; }
      return Date.now() - p.at < 5 * 60 * 1000;
    });
  }

  function loadIgMessages() {
    if (igState.loading) return igState.loading;
    igState.loading = fetchIgMessages().finally(() => { igState.loading = null; });
    return igState.loading;
  }

  async function fetchIgMessages() {
    if (!inviteToken) return null;
    const errBox = $('ig-inbox-error');
    const { ok, payload } = await fetchJson(`/api/connect/ig/messages?token=${encodeURIComponent(inviteToken)}`).catch(() => ({ ok: false, payload: {} }));
    if (payload && payload.code === 'INSTAGRAM_BUSY') { igState.busyUntil = Date.now() + 60 * 1000; return null; }
    if (!ok || !payload.ok) {
      if (errBox) { errBox.textContent = t('igInboxError'); errBox.hidden = false; }
      return null;
    }
    if (errBox) errBox.hidden = true;
    igState.account = payload.account || null;
    igState.mode = payload.mode === 'live' ? 'live' : 'history';
    igState.replyEnabled = Boolean(payload.replyEnabled);
    igState.reauth = Boolean(payload.reauth);
    if (payload.account && payload.account.username && $('success-view') && !$('success-view').hidden) {
      renderSummary({
        igAccount: payload.account.username,
        igType: payload.account.accountType,
        connectedAt: payload.account.connectedAt || new Date().toISOString()
      });
    }
    const nextThreads = Array.isArray(payload.threads) ? payload.threads : [];
    const currentKeys = new Set();
    let newestThreadWithInbound = '';
    for (const thread of nextThreads) {
      for (const msg of thread.messages || []) {
        const key = `${thread.threadId}:${msg.id}`;
        currentKeys.add(key);
        if (igState.seenKeys !== null && !igState.seenKeys.has(key) && msg.role === 'inbound') {
          igState.newKeys.add(key);
          if (!newestThreadWithInbound) newestThreadWithInbound = thread.threadId;
        }
      }
    }
    if (igState.seenKeys === null) igState.seenKeys = currentKeys;
    else for (const k of currentKeys) igState.seenKeys.add(k);
    // Beim Tippen nicht in ein anderes Gespraech springen.
    const typing = document.activeElement === $('ig-reply-text') && $('ig-reply-text').value.trim();
    if (newestThreadWithInbound && !typing) igState.selectedThreadId = newestThreadWithInbound;
    reconcilePending(nextThreads);
    igState.threads = nextThreads;
    if ($('ig-inbox') && !$('ig-inbox').hidden) renderIgInbox();
    return payload;
  }

  // Abruf alle 5 Sekunden (Instagram bremst sonst), nach 10 Minuten ohne Bedienung alle 30 Sekunden.
  function igPollDelay() {
    if (Date.now() < igState.busyUntil) return 15000;
    return Date.now() - igState.lastActivity > 10 * 60 * 1000 ? 30000 : 5000;
  }

  function startIgInboxPolling() {
    if (igState.pollTimer) clearTimeout(igState.pollTimer);
    const tick = async () => {
      if (!document.hidden && $('ig-inbox') && !$('ig-inbox').hidden) await loadIgMessages();
      igState.pollTimer = setTimeout(tick, igPollDelay());
    };
    tick();
  }

  ['pointermove', 'keydown', 'click', 'scroll', 'touchstart'].forEach((type) => {
    window.addEventListener(type, () => { igState.lastActivity = Date.now(); }, { passive: true });
  });

  const REPLY_ERRORS = {
    WINDOW_CLOSED: 'igErrWindow', REAUTH_REQUIRED: 'igErrReauth', REPLY_NOT_AVAILABLE: 'igErrReauth', SEND_UNKNOWN: 'igErrUnknown',
    TOO_MANY_ATTEMPTS: 'tooManyAttempts', TEXT_TOO_LONG: 'igErrTooLong', TEXT_EMPTY: 'igErrEmpty', THREAD_NOT_FOUND: 'igErrThread', THREAD_INVALID: 'igErrThread',
    PERMISSION_MISSING: 'igErrPermission', INSTAGRAM_BUSY: 'igErrBusy', INVITE_INVALID: 'inviteInvalid', SESSION_FAILED: 'sessionFailed', CSRF_VALIDATION_FAILED: 'sessionFailed'
  };

  async function ensureCsrf(force) {
    if (state.csrfToken && !force) return state.csrfToken;
    const { ok, payload } = await fetchJson('/api/connect/session', { method: 'POST' });
    if (!ok || !payload.csrfToken) throw new Error('SESSION_FAILED');
    state.csrfToken = payload.csrfToken;
    return state.csrfToken;
  }

  async function postReply(threadId, text, retried) {
    const csrf = await ensureCsrf(retried);
    const result = await fetchJson('/api/connect/ig/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-HYBOTE-CSRF': csrf },
      body: JSON.stringify({ inviteToken, threadId, text })
    });
    // Abgelaufene Sitzung: der Server hat nichts gesendet, also einmal mit neuer Sitzung wiederholen.
    if (!retried && !result.ok && result.payload && result.payload.code === 'CSRF_VALIDATION_FAILED') return postReply(threadId, text, true);
    return result;
  }

  async function sendIgReply() {
    if (igState.sending) return;
    const thread = igState.threads.find((th) => th.threadId === igState.composerThread);
    const textarea = $('ig-reply-text');
    const text = textarea.value.trim();
    if (!thread) return;
    if (!text) { setReplyStatus('error', t('igErrEmpty')); return; }
    if (Array.from(text).length > 1000) { setReplyStatus('error', t('igErrTooLong')); return; }
    if (!replyWindowOpen(thread)) { setReplyStatus('error', t('igErrWindow')); return; }
    igState.sending = true; setSendLoading(true); renderComposer(thread); setReplyStatus('', '');
    let code = '';
    try {
      const { ok, payload } = await postReply(thread.threadId, text, false);
      if (ok && payload.ok) {
        igState.pending.push({ threadId: thread.threadId, id: payload.messageId || `local-${Date.now()}`, text, createdAt: payload.sentAt || new Date().toISOString(), at: Date.now() });
        if (payload.messageId) { igState.sentIds.add(payload.messageId); saveSentIds(); }
        igState.drafts[thread.threadId] = '';
        textarea.value = '';
        igState.stickBottom = true;
        setReplyStatus('success', t('igReplySent'));
        setTimeout(() => { loadIgMessages(); }, 1500);
      } else {
        code = (payload && payload.code) || 'SEND_FAILED';
      }
    } catch (error) {
      // Netzfehler nach dem Abschicken: unklar, ob Instagram die Nachricht hat. Nie von selbst neu senden.
      code = error && error.message === 'SESSION_FAILED' ? 'SESSION_FAILED' : 'SEND_UNKNOWN';
    } finally {
      igState.sending = false; setSendLoading(false);
    }
    if (code) {
      if (code === 'REAUTH_REQUIRED' || code === 'REPLY_NOT_AVAILABLE') igState.reauth = true;
      setReplyStatus(code === 'SEND_UNKNOWN' ? 'warning' : 'error', t(REPLY_ERRORS[code] || 'igErrSend'));
      if (code === 'SEND_UNKNOWN') setTimeout(() => { loadIgMessages(); }, 1500);
    }
    renderIgInbox();
    if (!code) textarea.focus();
  }

  $('ig-composer').addEventListener('submit', (event) => { event.preventDefault(); sendIgReply(); });
  $('ig-reply-text').addEventListener('input', () => {
    igState.drafts[igState.composerThread] = $('ig-reply-text').value;
    updateReplyCounter();
    if (!$('ig-reply-status').classList.contains('is-warning')) setReplyStatus('', '');
  });
  $('ig-reply-text').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); sendIgReply(); }
  });
  $('ig-reauth-btn').addEventListener('click', () => {
    window.location.assign(`/api/connect/ig/start?invite=${encodeURIComponent(inviteToken)}`);
  });

  function renderProviders() {
    const allowed = state.invite.providers || ['microsoft', 'google', 'imap'];
    $('company-label').textContent = state.invite.company;
    document.querySelectorAll('.provider-button').forEach((button) => {
      const provider = button.dataset.provider;
      button.hidden = !allowed.includes(provider);
      const available = provider === 'imap' ? state.flags.mailConfigured !== false : Boolean(state.flags[provider]);
      button.disabled = !available;
      button.title = available ? '' : t('notConfigured');
    });
    const errorCode = params.get('error');
    if (errorCode) showError($('form-error'), errorCode); else clearError($('form-error'));
    showView('providers-view');
  }

  document.querySelectorAll('.provider-button').forEach((button) => {
    button.addEventListener('click', () => {
      const provider = button.dataset.provider;
      if (provider === 'imap') { $('imap-address').value = state.invite.email || ''; clearError($('imap-error')); showView('imap-view'); detectMailbox(); return; }
      window.location.assign(`/api/connect/${provider === 'microsoft' ? 'ms' : 'google'}/start?invite=${encodeURIComponent(inviteToken)}`);
    });
  });
  $('imap-back').addEventListener('click', () => renderProviders());

  // Server aus der Adresse ableiten (31.10.2026): füllt nur Felder, die leer sind, noch den Vorgabewert haben
  // (Ports 993/465) oder schon von hier stammen.
  const autoFilled = {};
  async function detectMailbox() {
    const note = $('imap-detect'); note.hidden = true;
    const domain = ($('imap-address').value.split('@')[1] || '').trim().toLowerCase();
    if (!domain.includes('.')) return;
    const { ok, payload } = await fetchJson(`/api/connect/mail-detect?domain=${encodeURIComponent(domain)}`).catch(() => ({ ok: false, payload: {} }));
    if (!ok || !payload.use) return;
    if (payload.use === 'microsoft') { note.textContent = t('detectMicrosoft'); note.hidden = false; return; }
    const fill = (id, value) => {
      const current = $(id).value.trim();
      if (current && current !== autoFilled[id] && current !== $(id).defaultValue) return;
      $(id).value = String(value); autoFilled[id] = String(value);
    };
    $('imap-tls').checked = true;
    fill('imap-host', payload.imapHost); fill('imap-port', payload.imapPort);
    fill('smtp-host', payload.smtpHost); fill('smtp-port', payload.smtpPort);
    note.textContent = t('detectFound').replace('{label}', payload.label) + (payload.appPassword ? ` ${t('detectAppPassword')}` : '');
    note.hidden = false;
  }
  $('imap-address').addEventListener('change', detectMailbox);

  $('imap-tls').addEventListener('change', (event) => {
    if ($('imap-port').value === '993' || $('imap-port').value === '143') $('imap-port').value = event.target.checked ? '993' : '143';
    if ($('smtp-port').value === '465' || $('smtp-port').value === '587') $('smtp-port').value = event.target.checked ? '465' : '587';
  });

  function setLoading(button, loading) {
    button.disabled = loading; button.classList.toggle('loading', loading);
    button.querySelector('.button-label').textContent = loading ? t('connecting') : t(button.id === 'imap-button' ? 'connectImap' : 'igConnectButton');
  }

  $('imap-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const errorBox = $('imap-error'); clearError(errorBox);
    const address = $('imap-address').value.trim(); const password = $('imap-password').value;
    const imapHost = $('imap-host').value.trim(); const smtpHost = $('smtp-host').value.trim();
    if (!address || !password || !imapHost || !smtpHost || !$('authority-check').checked || !$('privacy-check').checked) { showError(errorBox, 'INVALID_FORM'); return; }
    const button = $('imap-button'); setLoading(button, true);
    try {
      if (!state.csrfToken) {
        const { ok, payload } = await fetchJson('/api/connect/session', { method: 'POST' });
        if (!ok || !payload.csrfToken) throw new Error('SESSION_FAILED');
        state.csrfToken = payload.csrfToken;
      }
      const secure = $('imap-tls').checked;
      const { ok, payload } = await fetchJson('/api/connect/imap/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-HYBOTE-CSRF': state.csrfToken },
        body: JSON.stringify({
          inviteToken, address, user: $('imap-user').value.trim() || address, password,
          // Port 587 heißt STARTTLS: dort startet die Verbindung unverschlüsselt und wird dann hochgestuft.
          imapHost, imapPort: $('imap-port').value.trim(), imapSecure: secure, smtpHost, smtpPort: $('smtp-port').value.trim(), smtpSecure: secure && $('smtp-port').value.trim() !== '587',
          authorityAccepted: true, privacyAccepted: true
        })
      });
      if (!ok || !payload.ok) throw new Error(payload.code || 'SERVER_ERROR');
      $('imap-password').value = '';
      showSuccess({ provider: 'imap', address: payload.address, connectedAt: new Date().toISOString() }, false);
    } catch (error) {
      showError(errorBox, error.message);
    } finally {
      setLoading(button, false);
    }
  });

  $('ig-button').addEventListener('click', () => {
    const errorBox = $('ig-error'); clearError(errorBox);
    if (!state.flags.instagramEnabled) { showError(errorBox, 'INSTAGRAM_NOT_ENABLED'); return; }
    window.location.assign(`/api/connect/ig/start?invite=${encodeURIComponent(inviteToken)}`);
  });

  if ($('ig-refresh-btn')) {
    $('ig-refresh-btn').addEventListener('click', () => { loadIgMessages(); });
  }
  if ($('ig-open-inbox')) {
    $('ig-open-inbox').addEventListener('click', () => {
      const acc = igState.account || {};
      showSuccess({ igAccount: acc.username || '', igType: acc.accountType || '', connectedAt: acc.connectedAt || '' }, true);
    });
  }

  document.querySelectorAll('[data-set-lang]').forEach((buttonElement) => {
    buttonElement.addEventListener('click', () => {
      const next = new URLSearchParams(window.location.search); next.set('lang', buttonElement.dataset.setLang); window.location.search = next.toString();
    });
  });

  const requestedLanguage = params.get('lang');
  const browserLanguage = (navigator.language || '').slice(0, 2);
  function resolveLanguage(invite) {
    if (translations[requestedLanguage]) return requestedLanguage;
    if (invite && translations[invite.language]) return invite.language;
    if (translations[browserLanguage]) return browserLanguage;
    return 'en';
  }

  applyLanguage(translations[requestedLanguage] ? requestedLanguage : 'en');

  loadInvite().then(async (invite) => {
    state.invite = invite;
    applyLanguage(resolveLanguage(invite));
    if (!invite) { showView('gate-view'); return; }
    if (invite.channel === 'whatsapp') {
      // Sicherheitsnetz: WhatsApp-Links gehoeren auf die Meta-Seite.
      const next = new URLSearchParams(window.location.search); window.location.replace(`/meta-connect.html?${next.toString()}`); return;
    }
    if (invite.channel === 'instagram') {
      if (params.get('result') === 'ok') { showSuccess({ igAccount: params.get('account') || '', igType: params.get('type') || '', connectedAt: new Date().toISOString() }, false); return; }
      showView(state.flags.instagramEnabled ? 'instagram-view' : 'instagram-pending-view');
      if (params.get('error')) showError($('ig-error'), params.get('error'));
      if (state.flags.instagramEnabled) {
        const info = await loadIgMessages();
        if (info && info.account && info.account.connected) {
          if (params.get('view') === 'inbox') {
            showSuccess({ igAccount: info.account.username, igType: info.account.accountType, connectedAt: info.account.connectedAt }, true);
            return;
          }
          if ($('ig-open-inbox')) $('ig-open-inbox').hidden = false;
        }
      }
      return;
    }
    // E-Mail: erst Verbindungsstand (Redirect-Ergebnis oder Wiederbesuch), dann Anbieterwahl.
    const status = await loadStatus();
    if (status && status.connected) { showSuccess(status, params.get('result') !== 'ok'); return; }
    if (params.get('result') === 'ok') { showSuccess(status || {}, false); return; }
    renderProviders();
  });
})();
