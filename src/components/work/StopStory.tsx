/** What a click on Stop did to a Trino query before and after apache/superset#47541, as shown in the pull request. */
export function StopFigure() {
    const row = (when: string, state: string, ends: boolean) => (
        <div className={`stop-row${ends ? " is-ended" : ""}`}>
            <p className="stop-when">{when}</p>
            <div className="stop-lanes">
                <span className="stop-lane is-chart">
                    <span>the chart</span>
                </span>
                <span className="stop-lane is-query">
                    <span>the query</span>
                    <b>{state}</b>
                </span>
            </div>
        </div>
    );
    return (
        <figure className="stop" aria-label="Before the change, the chart stopped but the Trino query kept running. After it, Trino reports the query as killed.">
            <p className="stop-click" aria-hidden="true">
                <span>you click Stop</span>
            </p>
            <div aria-hidden="true">
                {row("Before", "RUNNING", false)}
                {row("After", "ADMINISTRATIVELY_KILLED", true)}
            </div>
        </figure>
    );
}
