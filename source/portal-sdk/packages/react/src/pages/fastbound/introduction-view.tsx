/**
 * FFL Monkey merchant screens (@fflmonkey/portal-sdk).
 *
 * The merchant's admin screens for Data Feed and FFL Checkout, compiled into
 * the plugins and the backend.
 *
 * This program is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the Free
 * Software Foundation; either version 2 of the License, or (at your option)
 * any later version.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
 * more details.
 *
 * @author    FFL Monkey <support@fflmonkey.com>
 * @copyright 2026 FFL Monkey
 * @license   https://www.gnu.org/licenses/gpl-2.0.html GPL-2.0-or-later
 * @link      https://fflmonkey.com
 */

import { t } from '../../i18n/index';

/**
 * The tab's heading before subscribing, and what FastBound and the add-on are.
 *
 * @returns The heading and its two lines.
 */
export function OfferHeadingView() {
    return (
        <>
            <div className="content-header">
                <h3>FastBound</h3>
            </div>
            <p className="content-description">
                {t("FastBound is the electronic bound book where you record every firearm you acquire and dispose of, so it knows which ones are on your shelf. This add-on puts those firearms on this website as in-house stock, next to your distributors' products.")}
            </p>
        </>
    );
}

type IntroductionViewProps = {
    /** The public page that says where FastBound shows the account number and API key. */
    docsUrl: string;
    stepsTitleId: string;
    needsTitleId: string;
    questionsTitleId: string;
};

/**
 * Under the plan card: How it works beside What you need, then the questions a merchant asks before subscribing.
 *
 * @param props The docs page's address, and the sections' heading ids.
 * @returns The introduction.
 */
export function IntroductionView({ docsUrl, stepsTitleId, needsTitleId, questionsTitleId }: IntroductionViewProps) {
    return (
        <div className="fb-intro">
            <div className="fb-intro-grid">
                <section className="ex-section" aria-labelledby={stepsTitleId}>
                    <div className="ex-section__head">
                        <div>
                            <h4 id={stepsTitleId}>{t('How it works')}</h4>
                        </div>
                    </div>
                    <ol className="fb-steps">
                        <StepView title={t('Subscribe')} text={t("With the plan above. The add-on joins this website's Data Feed license and is billed on its own.")} />
                        <StepView
                            title={t('Connect your FastBound account')}
                            text={t('On this tab, then choose the FastBound user and the acquire types and locations whose firearms go on your website.')}
                        />
                        <StepView title={t('Keep working in FastBound')} text={t('FFL Monkey keeps the stock here current. There is nothing to update on this website.')} />
                    </ol>
                </section>
                <section className="ex-section" aria-labelledby={needsTitleId}>
                    <div className="ex-section__head">
                        <div>
                            <h4 id={needsTitleId}>{t('What you need')}</h4>
                        </div>
                    </div>
                    <ul className="fb-needs">
                        <li>{t('Data Feed active on this website.')}</li>
                        <li>
                            {t('Your FastBound account number and an API key for it.')}{' '}
                            <a href={docsUrl} target="_blank" rel="noopener noreferrer">
                                {t('Where to find them')}
                            </a>
                        </li>
                        <li>{t("A UPC on each firearm in FastBound. A firearm shows on your website only when FFL Monkey's catalog has a product with that UPC.")}</li>
                        <li>{t('A price on each firearm in FastBound.')}</li>
                    </ul>
                </section>
            </div>
            <section className="ex-section" aria-labelledby={questionsTitleId}>
                <div className="ex-section__head">
                    <div>
                        <h4 id={questionsTitleId}>{t('Questions')}</h4>
                    </div>
                </div>
                <table className="form-table fb-questions">
                    <tbody>
                        <QuestionView
                            question={t('What is listed?')}
                            answer={t('New firearms only, unless you switch on Include used firearms: a used firearm shares its UPC with a new one, so it would be listed as new. Repairs, pawns and personal firearms start turned off.')}
                        />
                        <QuestionView
                            question={t('What price does it sell at?')}
                            answer={t('Its price in FastBound, never marked up: your markup and pricing rules do not apply to it. When firearms with the same UPC have different prices, the highest is used, so none sells below its own. If FastBound later has no price for it, the last one is kept. When a distributor you sell from offers the same product for less, the lower price shows, as for all your in-house stock; at the same price, yours wins.')}
                        />
                        <QuestionView
                            question={t('What happens when a firearm is sold or disposed of in FastBound?')}
                            answer={t('It is no longer available there, so the next read lowers its stock here, to 0 when it was the last one. Its price is kept, so it is listed again at that price if you acquire another. A sudden large drop is held for one more read first, in case FastBound answered short.')}
                        />
                        <QuestionView
                            question={t('Does it change anything in my FastBound account?')}
                            answer={t('No firearm, record or setting: FFL Monkey only reads your account. When live updates are on, it also adds one webhook under Settings > Webhooks, which Disconnect removes.')}
                        />
                        <QuestionView
                            question={t('What happens if I stop paying?')}
                            answer={t('FastBound keeps running while Stripe retries the payment and stops on the third day. Its firearms then show 0 in stock on this website until the payment is made, and on the 30th day the add-on is canceled for good. Your connection is kept, so paying in time brings everything back.')}
                        />
                    </tbody>
                </table>
            </section>
        </div>
    );
}

/**
 * One step of How it works: its name, then what it means.
 *
 * @param props The step's name and its sentence.
 * @returns The step.
 */
function StepView({ title, text }: { title: string; text: string }) {
    return (
        <li>
            <span>
                <b>{title}</b>
                {text}
            </span>
        </li>
    );
}

/**
 * One question and its answer, as a settings row.
 *
 * @param props The question and the answer.
 * @returns The row.
 */
function QuestionView({ question, answer }: { question: string; answer: string }) {
    return (
        <tr>
            <th scope="row">{question}</th>
            <td>{answer}</td>
        </tr>
    );
}
