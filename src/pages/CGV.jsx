import SEO from '../components/SEO'
import { FunnelLegalBack, FunnelLegalLink } from '../components/funnel-legal-nav'

/* CGV YoGyFace Studio — version du 1 janvier 2027. */

export default function CGV() {
  return (
    <section className="pt-32 md:pt-40 pb-24 px-[5%]">
      <SEO
        title="Conditions Générales de Vente"
        description="Conditions générales de vente du programme YoGyFace Studio : commande, paiement, rétractation, accès au programme et garantie."
        path="/cgv"
      />
      <div className="max-w-[800px] mx-auto">
        <FunnelLegalBack />
        <div className="animate-on-scroll section-badge" data-anim="fade">Légal</div>
        <h1 className="animate-on-scroll font-display text-[clamp(2rem,5vw,3.5rem)] font-black tracking-tighter text-noir mb-4">
          CONDITIONS GÉNÉRALES DE VENTE — YoGyFace Studio
        </h1>
        <p className="text-gris text-sm mb-12">YoGyFace Studio — Programme de Yoga du Visage</p>

        <div className="space-y-10 text-[15px] text-gris leading-relaxed break-words">
          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 1 — Le Vendeur</h2>
            <p>Le programme YoGyFace est vendu par <strong>YGF LLC</strong>, société de droit américain (limited liability company) immatriculée dans l'État du Wyoming, dont le siège social est situé 30 N Gould Street, Suite R, Sheridan, WY 82801, États-Unis, représentée par Laury ANATER, associée unique (ci-après « le Vendeur »).</p>
            <p className="mt-2">Contact : <a href="mailto:contact@yogyface.fr" className="text-corail hover:underline">contact@yogyface.fr</a> — Site : <strong>www.yogyface.fr</strong></p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 2 — Objet et acceptation</h2>
            <p>Les présentes conditions générales de vente (« CGV ») régissent la vente du programme numérique de yoga du visage YoGyFace Studio (« le Programme ») à toute personne physique agissant à des fins personnelles (« la Cliente »).</p>
            <p className="mt-2">Les CGV sont accessibles à tout moment sur le site et, avant tout paiement, par un lien placé à côté du bouton de commande. La validation de la commande vaut acceptation pleine et entière des présentes CGV, ce que rappelle la mention « En validant ma commande, j'accepte les conditions générales de vente » figurant sur la page de commande.</p>
            <p className="mt-2">La version applicable est celle en vigueur au moment de la commande.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 3 — Le Programme</h2>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">3.1 — Contenu</h3>
            <p>Le Vendeur propose la vente d'un programme numérique dénommé « YoGyFace Studio », conçu pour accompagner la Cliente dans la pratique du yoga du visage pendant une période active de six (6) mois. Il comprend, comme éléments à part entière du Programme :</p>
            <ul className="mt-2 space-y-1.5 ml-4 list-disc">
              <li>Un diagnostic initial du visage : un questionnaire composé de tests, photographies et vidéos que la Cliente transmet, permettant d'identifier ses différentes problématiques, ses priorités et les axes de travail correspondants ;</li>
              <li>La personnalisation du Programme à partir du diagnostic : après analyse du diagnostic le programme est conçu et personnalisé pour adresser les problématiques identifiées comme prioritaires par la Cliente, et déterminer les axes de travail et les exercices les plus adaptés selon l'expertise de Laury ;</li>
              <li>Une ordonnance beauté YoGyFace personnalisée, élaborée spécifiquement pour la Cliente à partir des données et informations recueillies lors de son diagnostic : la synthèse écrite des axes de travail et des recommandations d'exercices correspondant à son profil ;</li>
              <li>Un accès à la plateforme en ligne et au programme personnalisé, comprenant les vidéos de formation, exercices et contenus nécessaires au suivi du Programme ;</li>
              <li>L'accès à la bibliothèque d'exercices YoGyFace Studio ;</li>
              <li>La possibilité d'accéder à douze (12) séances collectives de coaching en direct (lives thématiques et lives FAQ), réparties sur la période active de 6 mois ;</li>
              <li>Un suivi de l'évolution, permettant à la Cliente de transmettre, aux échéances indiquées dans l'espace membre, les éléments nécessaires au suivi de son évolution et de recevoir un retour composé d'indications et de conseils pour adapter et améliorer sa pratique ;</li>
              <li>L'accès à une communauté privée pendant la période active ;</li>
              <li>Des supports pédagogiques complémentaires mis à disposition au cours du Programme.</li>
            </ul>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">3.2 — Ce que le Programme n'est pas</h3>
            <p>Le Programme est personnalisé à partir des informations et problématiques identifiées lors du diagnostic, mais ne constitue pas un accompagnement individuel de type « 1-to-1 ». La personnalisation porte sur la définition des axes de travail, des exercices et des contenus proposés à partir du diagnostic validé avec l'experte. Les séances en direct et le suivi sont proposés dans le cadre du fonctionnement général du Programme et ne constituent pas des séances individuelles exclusives avec une coach.</p>
            <p className="mt-2">Les mots « diagnostic » et « ordonnance » désignent une analyse esthétique du visage et des recommandations d'exercices. Ils n'ont aucune portée médicale (article 11).</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">3.3 — Les intervenantes</h3>
            <p>Les séances, analyses et suivis sont assurés par Laury Anater et par une équipe de coachs, et d'intervenantes indépendantes, formées à la méthode et intervenant pour le compte du Vendeur. Sauf mention particulière, aucune d'elles n'intervient en qualité de professionnelle de santé.</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">3.4 — Délai pour compléter le diagnostic</h3>
            <p>Le diagnostic initial doit être complété dans un délai de <strong>quatre-vingt-dix (90) jours</strong> à compter de l'achat (ou de la date de début reportée, article 8). L'envoi du diagnostic marque le début de l'exécution du Programme : c'est à partir de lui que l'analyse, l'ordonnance et le programme personnalisé sont réalisés, puis l'accès à la plateforme et aux contenus personnalisés mis à disposition selon les modalités prévues dans le cadre du Programme.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 4 — Prix</h2>
            <p>Les prix sont indiqués en euros, toutes taxes comprises. Le prix applicable est celui affiché au moment de la validation de la commande. Des facilités de paiement peuvent être proposées.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 5 — Commande</h2>
            <p>La commande se passe sur le site : choix du Programme, saisie des informations, choix du moyen de paiement, puis paiement sécurisé.</p>
            <p className="mt-2">Après le paiement, la Cliente reçoit un e-mail de confirmation qui contient le récapitulatif de sa commande.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 6 — Paiement</h2>
            <p>Le paiement s'effectue par carte bancaire (Visa, Mastercard, American Express), PayPal ou Klarna, via les prestataires de paiement Stripe, PayPal et Klarna ou tout autre moyen de paiement mis à disposition sur la page de paiement. Le Vendeur ne conserve aucune donnée bancaire.</p>
            <p className="mt-2"><strong>Paiement en plusieurs fois.</strong> Le paiement échelonné constitue une simple facilité de règlement : le prix total du Programme est dû dès la validation de la commande. Chaque échéance reste due jusqu'au terme du plan de paiement, que la Cliente utilise ou non le Programme. En cas d'échec d'une échéance, la Cliente en est informée par e-mail ; à défaut de régularisation sous 30 jours, l'accès au Programme peut être suspendu jusqu'au paiement des sommes dues.</p>
            <p className="mt-2">La révocation de l'autorisation de paiement, la modification ou l'indisponibilité du moyen de paiement n'éteignent pas l'obligation de payer les sommes restant dues.</p>
            <p className="mt-2">À défaut de paiement, le Vendeur peut engager toute action en recouvrement, notamment par mise en demeure puis par voie d'injonction de payer. Les sommes impayées portent intérêts au taux légal à compter de la mise en demeure.</p>
          </div>

          <div id="retractation">
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 7 — Droit de rétractation</h2>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">7.1 — Délai légal de rétractation</h3>
            <p>Conformément aux dispositions du Code de la consommation, la Cliente dispose d'un délai légal de <strong>quatorze (14) jours</strong> à compter de la commande pour exercer son droit de rétractation, sans avoir à justifier de motifs, sous réserve de non-consommation du programme personnalisé comme détaillé dans l'article 7.2.</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">7.2 — Demande d'exécution immédiate et renonciation</h3>
            <p>Conformément aux dispositions du Code de la consommation, lorsque l'exécution du service ou la fourniture de contenus numériques commence avant l'expiration du délai de rétractation de quatorze jours, la Cliente peut renoncer à ce droit, sous réserve d'avoir expressément demandé le commencement de l'exécution avant l'expiration dudit délai et d'en avoir reconnu les conséquences.</p>
            <p className="mt-2">Le Programme constitue un contenu numérique personnalisé fourni en ligne, dont l'exécution débute avec le traitement du diagnostic (article 3.4).</p>
            <p className="mt-2">En envoyant son diagnostic avant l'expiration du délai de quatorze jours, la Cliente :</p>
            <ul className="mt-2 space-y-1.5 ml-4 list-disc">
              <li>demande expressément que son diagnostic soit traité et que l'exécution du Programme commence immédiatement, avant la fin du délai de rétractation ;</li>
              <li>reconnaît expressément perdre son droit de rétractation dès l'envoi de son diagnostic.</li>
            </ul>
            <p className="mt-2">L'envoi du diagnostic vaut ainsi demande d'exécution immédiate et acceptation des conséquences de cette demande. En conséquence, dès l'envoi du diagnostic, le droit de rétractation ne peut plus être exercé et aucun remboursement n'est dû au titre de ce droit.</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">7.3 — Avant l'envoi du diagnostic</h3>
            <p>Tant que la Cliente n'a pas envoyé son diagnostic, elle peut se rétracter dans le délai de quatorze jours à compter de la commande en écrivant à <a href="mailto:contact@yogyface.fr" className="text-corail hover:underline">contact@yogyface.fr</a> (nom, prénom, e-mail, date de commande), ou au moyen du formulaire de rétractation figurant en annexe. Le Vendeur rembourse alors l'intégralité des sommes versées dans un délai de quatorze (14) jours, par le même moyen de paiement ; les échéances restantes sont annulées.</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">7.4 — Si le droit de rétractation devait néanmoins s'appliquer</h3>
            <p>Si, pour quelque raison que ce soit, le droit de rétractation devait être reconnu à la Cliente pour une partie des prestations après le début de leur exécution, la Cliente resterait redevable d'un montant proportionnel aux prestations fournies jusqu'à la communication de sa décision de se rétracter. Le diagnostic, son analyse et l'ordonnance personnalisée, réalisés au début du Programme, en constituent une part essentielle.</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">7.5 — Pause et report</h3>
            <p>Une pause ou un report du Programme (article 8) ne prolonge pas le délai de rétractation, qui court à compter de la commande.</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">7.6 — Au-delà du délai de quatorze jours</h3>
            <p>Au-delà du délai légal de rétractation de quatorze (14) jours, aucun remboursement ne pourra être demandé au titre du droit de rétractation. Toute demande éventuelle de remboursement formulée au-delà de ce délai relève exclusivement des conditions de la garantie commerciale prévue à l'article 10 ter et doit respecter l'ensemble des conditions qui y sont définies.</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">7.7 — Situations exceptionnelles</h3>
            <p>En cas de situation exceptionnelle invoquée par la Cliente (notamment problème de santé grave, événement personnel grave), un délai supplémentaire ou report pourra être consenti par le Vendeur suite à la présentation de documents probants permettant d'établir la réalité de la situation invoquée. La seule déclaration de la Cliente ne pourra, à elle seule, être considérée comme suffisante.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 8 — Accès, durée et pause</h2>
            <ul className="space-y-1.5 ml-4 list-disc">
              <li><strong>Accès aux contenus de la plateforme :</strong> pendant toute la durée d'exploitation du Programme par le Vendeur</li>
              <li><strong>Période active :</strong> 6 mois à compter du diagnostic, ou de la date de début reportée</li>
              <li><strong>Séances en direct :</strong> 12, réparties sur la période active</li>
              <li><strong>Suivi d'évolution :</strong> pendant la période active</li>
            </ul>
            <p className="mt-3">L'accès à la communauté, à la bibliothèque d'exercices et au replay est accordé sans limite de durée.</p>
            <p className="mt-2">Après la période active, la communauté est autogérée entre les membres, et le Vendeur ne doit pas assurer de support après la période active.</p>
            <p className="mt-2">Les contenus de la plateforme évoluent : le Vendeur peut les mettre à jour, les remplacer ou retirer certains enregistrements (notamment les replays de séances en direct).</p>
            <p className="mt-2">Si le Vendeur cesse d'exploiter le Programme, la Cliente en est informée par e-mail au moins trente (30) jours à l'avance.</p>
            <p className="mt-2">La Cliente peut demander, par e-mail à <a href="mailto:contact@yogyface.fr" className="text-corail hover:underline">contact@yogyface.fr</a>, une pause ou le report du début du Programme. La durée cumulée des pauses et reports est limitée à <strong>deux (2) mois maximum</strong>. La date de début, le délai du diagnostic, la période active et le calendrier des séances sont décalés d'autant. Le Vendeur confirme la nouvelle date par e-mail.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 9 — Engagements de la Cliente</h2>
            <p>La Cliente s'engage à :</p>
            <ul className="mt-2 space-y-1.5 ml-4 list-disc">
              <li>fournir des informations exactes et complètes lors du diagnostic, y compris sur son état de santé et les contre-indications de l'article 11, et signaler tout changement ;</li>
              <li>respecter les consignes de pratique du Programme et veiller à sa propre sécurité ;</li>
              <li>garder ses identifiants confidentiels et utiliser le Programme à titre strictement personnel ;</li>
              <li>ne pas partager, copier, enregistrer ni revendre les contenus ;</li>
              <li>se comporter avec respect envers les autres membres, les coachs et l'équipe.</li>
            </ul>
            <p className="mt-3">La Cliente est seule garante de son intégrité physique et pratique les exercices sous sa propre responsabilité. En cas de douleur ou de symptôme inhabituel, elle cesse la pratique et consulte un professionnel de santé. Le Vendeur ne saurait être tenu responsable des conséquences de la pratique du Programme sur la santé ou l'intégrité physique de la Cliente, notamment en cas de non-respect des consignes, d'information inexacte ou de contre-indication non signalée.</p>
            <p className="mt-2">Les suivis d'évolution et la participation aux séances en direct sont fortement recommandés pour tirer pleinement parti du Programme ; leur absence ne prive pas la Cliente de l'accès aux autres éléments du Programme, mais peut lui faire perdre le bénéfice de la garantie commerciale (article 10 ter).</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 10 — Résultats</h2>
            <p>Le Vendeur s'engage à fournir le Programme tel que décrit à l'article 3, avec soin et professionnalisme (obligation de moyens). Les résultats du yoga du visage varient d'une personne à l'autre et dépendent notamment de la régularité de la pratique : aucun résultat n'est garanti.</p>
            <p className="mt-2">L'absence de résultat, la non-utilisation du Programme ou de l'un de ses éléments (séances en direct, suivi d'évolution, communauté) ne donnent pas droit à remboursement, sous réserve de la garantie commerciale prévue à l'article 10 ter.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 10 bis — Garantie légale de conformité</h2>
            <p>La Cliente bénéficie de la garantie légale de conformité applicable aux contenus et services numériques (pour les consommatrices résidant en France, articles L. 224-25-1 et suivants du Code de la consommation). En cas de défaut de conformité — par exemple un contenu promis inaccessible — elle peut obtenir la mise en conformité sous 30 jours. Elle adresse sa demande à <a href="mailto:contact@yogyface.fr" className="text-corail hover:underline">contact@yogyface.fr</a>.</p>
          </div>

          <div id="garantie">
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 10 ter — Garantie commerciale YoGyFace Studio</h2>
            <p><strong>Nature de la garantie commerciale.</strong> Le Vendeur propose, sans supplément de prix, une garantie commerciale. Il s'agit d'un engagement volontaire qu'aucune disposition légale ne lui impose. Elle s'ajoute aux droits que la Cliente tient de la loi, sans les remplacer ni les restreindre, notamment :</p>
            <ul className="mt-2 space-y-1.5 ml-4 list-disc">
              <li>le droit de rétractation (article 7) ;</li>
              <li>la garantie légale de conformité des contenus et services numériques (articles L. 224-25-12 et suivants du Code de la consommation).</li>
            </ul>
            <p className="mt-2">Elle est régie exclusivement par le présent article.</p>

            <p className="mt-3"><strong>Objet de la garantie commerciale :</strong></p>
            <p className="mt-2">Si toutes les conditions ci-dessous sont remplies, la garantie commerciale donne droit au remboursement intégral des sommes versées au titre du Programme. Le remboursement intervient dans un délai de trente (30) jours à compter de la réception d'une demande complète, après vérification par l'équipe du respect de l'ensemble des conditions d'éligibilité.</p>
            <p className="mt-2">La garantie commerciale ne constitue <strong>pas une garantie de résultat</strong>. L'absence de résultat, à elle seule, ne saurait ouvrir automatiquement droit à un remboursement.</p>

            <p className="mt-3"><strong>Conditions d'éligibilité.</strong> L'accès à la garantie commerciale est soumis au respect cumulatif de l'ensemble des conditions prévues ci-dessous. Pour être éligible à la garantie commerciale, la Cliente doit :</p>
            <ul className="mt-2 space-y-3 ml-4 list-disc">
              <li>
                <strong>Avoir suivi les trois (3) premiers mois complets du Programme.</strong> La Cliente doit avoir intégralement suivi les trois (3) premiers mois du Programme. Cette condition constitue une condition minimale de suivi et ne donne en aucun cas droit à une demande de remboursement à l'issue de ces trois (3) mois.
              </li>
              <li>
                <strong>Être restée active pendant l'intégralité des six (6) mois de la période active.</strong> La Cliente doit maintenir une activité régulière sur l'ensemble de la période de six (6) mois, notamment par la connexion à son espace membre, la consultation des contenus mis à disposition et la participation aux différentes actions prévues dans le cadre du Programme. L'activité de la Cliente pourra être vérifiée à partir des données enregistrées sur la plateforme, notamment les connexions, la fréquence des accès à l'espace membre ainsi que la consultation et la lecture des contenus.
              </li>
              <li>
                <strong>Présenter sa demande dans les quinze (15) jours suivant la fin des six (6) mois de la période active.</strong> La demande ne peut être présentée qu'à l'issue des six (6) mois de la période active, et au plus tard dans un délai de quinze (15) jours suivant leur expiration. Passé ce délai, aucune demande au titre de la garantie commerciale n'est recevable. Le fait d'avoir suivi les trois (3) premiers mois du Programme, ou d'avoir satisfait à certaines des conditions de la garantie commerciale avant l'issue des six (6) mois, ne permet pas de solliciter un remboursement de manière anticipée.
              </li>
              <li>
                {/* Garantie : 2 lives minimum chaque mois, soit 12 sur 6 mois. */}
                <strong>Avoir participé aux douze (12) lives proposés pendant les six (6) mois de la période active, à raison d'au moins deux (2) lives par mois, avec un minimum de trois (3) inscriptions à un live FAQ.</strong> La participation aux lives doit être répartie de manière régulière sur l'intégralité des six (6) mois. Les participations ne peuvent pas être concentrées sur une période donnée afin de compenser l'absence de participation au cours d'un ou plusieurs autres mois. Lors des lives FAQ, la Cliente doit allumer sa caméra pour valider la gestuelle.
              </li>
              <li>
                {/* Garantie : 5 pratiques/semaine les 3 premiers mois, puis 4 minimum. */}
                <strong>Avoir pratiqué les routines du Programme au moins cinq (5) fois par semaine pendant les trois (3) premiers mois de la période active, puis au moins quatre (4) fois par semaine pendant les trois (3) mois suivants.</strong> La pratique doit rester régulière : les séances ne peuvent pas être concentrées sur certaines semaines afin de compenser l'absence de pratique au cours d'autres semaines. Le respect de cette condition pourra être vérifié à partir des données d'activité enregistrées sur la plateforme, ainsi que des éléments demandés par le Vendeur lors de l'examen de la demande.
              </li>
              <li>
                <strong>Avoir consulté et suivi les contenus du Programme disponibles sur la plateforme.</strong> L'activité de la Cliente sur la plateforme peut être prise en compte dans l'appréciation du respect des conditions de la garantie commerciale. La plateforme permet notamment de constater les connexions, la fréquence des accès à l'espace membre ainsi que la consultation et/ou la lecture des contenus disponibles. Ces données d'activité peuvent être utilisées afin de vérifier que la Cliente a effectivement suivi le Programme et réalisé les actions prévues.
              </li>
              <li>
                <strong>Avoir effectué les six (6) suivis d'évolution prévus après le 1er, 2e, 3e, 4e, 5e et 6e mois du Programme, chacun dans le délai imparti.</strong> Chaque suivi d'évolution doit être effectué entre sa date prévue, telle que communiquée par l'équipe, et le quinzième (15e) jour suivant cette date inclus. Un suivi ne peut pas être effectué avant sa date prévue. Un suivi effectué après ce délai est considéré comme effectué en retard. La Cliente est tenue de renseigner et de maintenir à jour les éléments nécessaires à son suivi. Ces mises à jour sont indispensables au bon fonctionnement du service de suivi et permettent à l'équipe d'assurer un suivi régulier pendant toute la durée du Programme. Le respect de ces obligations pourra être vérifié à partir des données enregistrées sur la plateforme ainsi que des éléments transmis dans le cadre du suivi. L'absence d'un ou plusieurs suivis ou les retards répétés entraînent la perte du bénéfice de la garantie commerciale.
              </li>
            </ul>
            <p className="mt-3">Le respect des présentes conditions est apprécié sur l'ensemble de la période concernée. Le non-respect d'une ou plusieurs de ces conditions entraîne la perte du bénéfice de la garantie commerciale.</p>
            <p className="mt-2"><strong>Modalités de la demande.</strong> Toute demande au titre de la garantie commerciale doit être adressée exclusivement à l'adresse e-mail suivante : <a href="mailto:contact@yogyface.fr" className="text-corail hover:underline">contact@yogyface.fr</a>, dans le délai prévu au point 3. La demande doit permettre de vérifier le respect de l'ensemble des conditions d'éligibilité. Le Vendeur peut demander à la Cliente tout renseignement ou justificatif complémentaire nécessaire à la validation de sa demande. La demande est réputée complète à la réception de l'ensemble de ces éléments.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 11 — Avertissement médical et responsabilité</h2>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">11.1 — Le programme YoGyFace Studio n'est pas un acte médical</h3>
            <div className="p-4 bg-rose/10 rounded-xl border border-corail/10">
              <p className="text-sm">Le Programme est une méthode de gymnastique faciale et de bien-être. Il ne constitue en aucun cas un acte médical, paramédical ou thérapeutique, ni un soin esthétique. Il consiste en conseils et recommandations d'exercices, que la Cliente pratique elle-même : aucune intervenante ne pratique de massage, de manipulation ni aucun autre acte sur la Cliente. Il ne remplace ni un avis, ni un diagnostic, ni un traitement médical. Les coachs et intervenantes ne sont pas des professionnelles de santé et ne délivrent aucun conseil médical.</p>
            </div>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">11.2 — Contre-indications</h3>
            <p>Avant de commencer, la Cliente consulte un médecin si elle se trouve dans l'une des situations suivantes, et le signale lors de son diagnostic : injections esthétiques récentes (botox, acide hyaluronique, fils tenseurs) ; chirurgie du visage ou du cou récente ; troubles de l'articulation de la mâchoire ; problèmes cervicaux ; paralysie faciale ou pathologie neurologique du visage ; affection de la peau en cours ; grossesse ; toute pathologie ou tout traitement en cours ou récent susceptible d'interagir avec la pratique du yoga de visage.</p>
            <p className="mt-2">Pour les clientes concernées par des problèmes thyroïdiens, lymphatiques ou cancéreux, il est conseillé et rappelé de ne pas pratiquer le drainage lymphatique.</p>
            <p className="mt-2">La Cliente interrompt immédiatement la pratique en cas de douleur, de gêne ou de réaction inhabituelle, et consulte un professionnel de santé. Ces consignes sont rappelées dans le Programme lui-même.</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">11.3 — Responsabilité</h3>
            <p>La Cliente pratique les exercices sous sa propre responsabilité. Le Vendeur et ses intervenantes ne sauraient être tenus responsables des conséquences :</p>
            <ul className="mt-2 space-y-1.5 ml-4 list-disc">
              <li>d'une pratique non conforme aux consignes du Programme ;</li>
              <li>d'une contre-indication ou d'une information de santé non déclarée ou inexacte ;</li>
              <li>de la poursuite de la pratique malgré une douleur, une gêne ou un avis médical contraire.</li>
            </ul>
            <p className="mt-2">Le Vendeur répond uniquement des manquements à ses propres obligations au titre des présentes. Aucune stipulation des présentes CGV ne limite les droits que la Cliente tient des dispositions impératives de la loi.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 12 — Propriété intellectuelle</h2>
            <p>L'ensemble des contenus du Programme (vidéos, textes, ordonnances, méthode RESET™, méthode STUDIO, supports) est la propriété exclusive du Vendeur ou de Laury Anater. La Cliente acquiert uniquement un droit d'accès personnel, non cessible et non transférable. Sont strictement interdits : la reproduction, la diffusion, l'enregistrement des séances en direct, le partage du lien d'accès personnel et toute utilisation commerciale.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 13 — Données personnelles et photographies</h2>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">13.1 — Collecte des données</h3>
            <p>Le Vendeur, responsable du traitement, collecte les données nécessaires à la commande et au Programme : identité, coordonnées, données de commande et de paiement (traitées par les prestataires de paiement), réponses au questionnaire de diagnostic, photographies du visage, vidéos de réponses, informations de santé déclarées par la Cliente (contre-indications) et données d'activité sur la plateforme (connexions, accès à l'espace membre, consultation des contenus, participation aux lives, suivis).</p>
            <p className="mt-2">Les informations de santé ne sont collectées qu'avec le consentement exprès de la Cliente. Elles servent uniquement à adapter le Programme et à sa sécurité.</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">13.2 — Accès aux données</h3>
            <p>Les données sont accessibles à l'équipe du Vendeur et à ses prestataires indépendants (coachs, assistants, service client), dans la stricte limite de leur mission. Chacun est tenu par contrat à la confidentialité et au respect de la réglementation sur les données. Ces transferts sont encadrés par les clauses contractuelles types adoptées par la Commission européenne.</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">13.3 — Photographies et témoignages à des fins de communication</h3>
            <p>Les photographies de la Cliente servent uniquement au Programme et à son suivi. Elles ne sont jamais utilisées à des fins de communication ou de publicité (site, réseaux sociaux, supports promotionnels), même floutées, sans un accord séparé du diagnostique et explicite de la Cliente. Cet accord est facultatif, n'est pas une condition de l'achat, précise les usages autorisés et leur durée, et peut être retiré à tout moment, sans justification, sur simple e-mail.</p>

            <h3 className="font-display font-bold text-base tracking-tight text-noir mt-4 mb-2">13.4 — Conservation et droits</h3>
            <p>Les données sont conservées pendant la durée d'accès au Programme, puis deux (2) ans à compter du dernier contact pour les données de la relation client ; les photographies et informations de santé, 12 mois après la fin de la période active.</p>
            <p className="mt-2">La Cliente dispose d'un droit d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité, et peut retirer son consentement à tout moment, en écrivant à <a href="mailto:contact@yogyface.fr" className="text-corail hover:underline">contact@yogyface.fr</a>. Représentant dans l'Union européenne (article 27 du RGPD) : DataRep — <a href="mailto:datarequest@datarep.com?subject=YGF%20LLC" className="text-corail hover:underline">datarequest@datarep.com</a> (objet : « YGF LLC »). Elle peut introduire une réclamation auprès de la CNIL (<a href="https://www.cnil.fr" className="text-corail hover:underline" target="_blank" rel="noreferrer">www.cnil.fr</a>) ou de l'autorité de son pays de résidence.</p>
            <p className="mt-2">Pour le détail : <FunnelLegalLink to="/confidentialite" className="text-corail hover:underline">Politique de confidentialité</FunnelLegalLink>.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 14 — Communauté, comportement et suspension</h2>
            <p>L'accès à la communauté est soumis aux règles de bonne conduite et de modération. Tout comportement agressif, insultant, menaçant, harcelant ou inapproprié envers les autres participantes, les coachs ou l'équipe, ainsi que toute violation des articles 9 et 12, peut entraîner, après un avertissement par e-mail resté sans effet (sauf en cas de faits graves), la suspension ou le retrait de l'accès à la communauté ou au Programme, sans remboursement.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 15 — Coachs et intervenantes</h2>
            <p>Pendant le Programme et après son terme, la Cliente s'engage à ne pas solliciter directement, à des fins commerciales ou professionnelles, les coachs ou intervenantes du Programme en dehors des canaux prévus par le Vendeur, ni à chercher à contourner le Vendeur. Sauf accord exprès du Vendeur, elle ne souscrit pas directement auprès d'une coach du Programme une prestation ayant pour objet de contourner le Programme ou le Vendeur.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 16 — Réclamations et médiation</h2>
            <p>Toute réclamation est adressée par écrit à <a href="mailto:contact@yogyface.fr" className="text-corail hover:underline">contact@yogyface.fr</a>. Le Vendeur en accuse réception sous deux (2) jours ouvrés et y apporte une réponse écrite et motivée sous quinze (15) jours ouvrés.</p>
            <p className="mt-2">Si la réclamation écrite n'a pas abouti, la Cliente peut recourir gratuitement au médiateur de la consommation.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 17 — Droit applicable</h2>
            <p>Les présentes CGV sont soumises au droit de l'État du Wyoming (États-Unis). Les consommatrices résidant dans l'Union européenne conservent le bénéfice des dispositions impératives de protection des consommateurs de leur pays de résidence, ainsi que la possibilité de saisir les juridictions de ce pays.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Article 18 — Versions des CGV</h2>
            <p>Le Vendeur peut modifier les présentes CGV. Chaque version est datée et archivée. La version applicable à une commande est celle acceptée par la Cliente lors de cette commande ; une modification ultérieure ne s'applique pas aux commandes déjà passées.</p>
          </div>

          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-noir mb-3">Annexe — Formulaire de rétractation</h2>
            <p className="text-sm italic">(À compléter et renvoyer uniquement si la Cliente souhaite se rétracter avant l'envoi de son diagnostic — article 7.3.)</p>
            <div className="mt-4 p-4 border border-noir/10 rounded-xl space-y-2 text-sm">
              <p>À l'attention de YGF LLC — <a href="mailto:contact@yogyface.fr" className="text-corail hover:underline">contact@yogyface.fr</a></p>
              <p>Je vous notifie par la présente ma rétractation du contrat portant sur le programme YoGyFace Studio.</p>
              <p>Commandé le : …</p>
              <p>Nom et prénom : …</p>
              <p>Adresse e-mail utilisée pour la commande : …</p>
              <p>Date : …</p>
            </div>
          </div>

          <div className="pt-6 border-t border-noir/8">
            <p className="text-gris/50 text-xs">© 2026 — Laury Anater — YoGyFace · YGF LLC · Tous droits réservés</p>
          </div>
        </div>
      </div>
    </section>
  )
}
