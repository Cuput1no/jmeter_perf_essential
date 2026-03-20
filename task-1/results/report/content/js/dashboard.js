/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [1.0, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "S01_T08_SUBMIT_ORDER-0"], "isController": false}, {"data": [1.0, 500, 1500, "OPEN_RANDOM_PRODUCT"], "isController": false}, {"data": [1.0, 500, 1500, "S01_T07_PLACE_AN_ORDER"], "isController": false}, {"data": [1.0, 500, 1500, "S01_T08_SUBMIT_ORDER-1"], "isController": false}, {"data": [1.0, 500, 1500, "03_Redirect_to_Home"], "isController": true}, {"data": [1.0, 500, 1500, "S01_T02_TABLES_PAGE"], "isController": false}, {"data": [1.0, 500, 1500, "04_Checkout"], "isController": true}, {"data": [1.0, 500, 1500, "S01_T06_OPEN_CART"], "isController": false}, {"data": [1.0, 500, 1500, "ADD_PRODUCT_TO_CART"], "isController": false}, {"data": [1.0, 500, 1500, "02_Add_Chairs"], "isController": true}, {"data": [1.0, 500, 1500, "S01_T01_HOME_PAGE"], "isController": false}, {"data": [1.0, 500, 1500, "01_Add_Table"], "isController": true}, {"data": [1.0, 500, 1500, "S01_T05_RETURN_HOME_PAGE"], "isController": false}, {"data": [1.0, 500, 1500, "S01_T08_SUBMIT_ORDER"], "isController": false}, {"data": [1.0, 500, 1500, "S01_1_T01_CHAIRS_PAGE"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 190, 0, 0.0, 83.82105263157897, 31, 191, 79.0, 126.60000000000002, 141.45, 180.99000000000004, 1.3874183066194459, 12.381160947369382, 1.5647106274416738], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["S01_T08_SUBMIT_ORDER-0", 4, 0, 0.0, 112.25, 86, 134, 114.5, 134.0, 134.0, 134.0, 0.11146097472622397, 0.05235618051104857, 0.5002409908184022], "isController": false}, {"data": ["OPEN_RANDOM_PRODUCT", 37, 0, 0.0, 90.94594594594592, 67, 147, 87.0, 123.0, 141.60000000000002, 147.0, 0.28544096772202676, 3.1757944492339383, 0.25732479131950875], "isController": false}, {"data": ["S01_T07_PLACE_AN_ORDER", 7, 0, 0.0, 65.42857142857143, 55, 80, 61.0, 80.0, 80.0, 80.0, 0.09183941222776175, 1.249928250459197, 0.10618932038834952], "isController": false}, {"data": ["S01_T08_SUBMIT_ORDER-1", 4, 0, 0.0, 52.75, 43, 58, 55.0, 58.0, 58.0, 58.0, 0.11170688114387846, 0.9802715175379804, 0.1133432124106345], "isController": false}, {"data": ["03_Redirect_to_Home", 25, 0, 0.0, 90.79999999999998, 75, 149, 85.0, 120.00000000000006, 145.7, 149.0, 0.1922130643375569, 2.2153306497186, 0.16762330708343587], "isController": true}, {"data": ["S01_T02_TABLES_PAGE", 25, 0, 0.0, 93.6, 67, 173, 84.0, 140.0, 163.09999999999997, 173.0, 0.19486643854302263, 2.12545239461623, 0.17107903149431378], "isController": false}, {"data": ["04_Checkout", 7, 0, 0.0, 254.14285714285714, 182, 339, 254.0, 339.0, 339.0, 339.0, 0.09491139343484332, 3.2509138399454938, 0.6765879438802489], "isController": true}, {"data": ["S01_T06_OPEN_CART", 7, 0, 0.0, 65.0, 54, 84, 64.0, 84.0, 84.0, 84.0, 0.09195160718273412, 0.8679215734890381, 0.08261277207823768], "isController": false}, {"data": ["ADD_PRODUCT_TO_CART", 37, 0, 0.0, 48.16216216216216, 31, 61, 51.0, 59.0, 60.1, 61.0, 0.28452346165085124, 0.21700471049737777, 0.28304407181910457], "isController": false}, {"data": ["02_Add_Chairs", 12, 0, 0.0, 208.74999999999997, 175, 302, 195.5, 283.1000000000001, 302.0, 302.0, 0.10921501706484642, 2.430869596131968, 0.3025810580204778], "isController": true}, {"data": ["S01_T01_HOME_PAGE", 25, 0, 0.0, 107.43999999999997, 76, 161, 105.0, 144.8, 157.39999999999998, 161.0, 0.1962754765568571, 2.3101086899985868, 0.14068964823509092], "isController": false}, {"data": ["01_Add_Table", 25, 0, 0.0, 348.48, 273, 421, 348.0, 399.6000000000001, 420.7, 421.0, 0.19569778000438365, 6.759921143579547, 0.6835356522215612], "isController": true}, {"data": ["S01_T05_RETURN_HOME_PAGE", 25, 0, 0.0, 90.79999999999998, 75, 149, 85.0, 120.00000000000006, 145.7, 149.0, 0.1922130643375569, 2.2153306497186, 0.16762330708343587], "isController": false}, {"data": ["S01_T08_SUBMIT_ORDER", 7, 0, 0.0, 123.71428571428571, 67, 191, 129.0, 191.0, 191.0, 191.0, 0.09253995743161958, 1.0367496207514244, 0.46954216682310324], "isController": false}, {"data": ["S01_1_T01_CHAIRS_PAGE", 12, 0, 0.0, 87.0, 69, 138, 78.5, 131.40000000000003, 138.0, 138.0, 0.10960305427177904, 1.1312448052719069, 0.09622377518586851], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 190, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
