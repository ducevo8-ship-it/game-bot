const W = 1280, H = 860, c = document.getElementById('c'), ctx = c.getContext('2d');
const $ = id => document.getElementById(id);
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const IMG = { fish: new Image(), shark: new Image() };
const SPR = { fish: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGIAAABLCAYAAACLBlLwAAAZ30lEQVR4nO2dXYxt2XHXf1W19j6n+3bfr/m48z22Z+zJjB1iExQlIgIcIRLFEhKCByM5EITkJ4wI8AgPSHnmCRQhUISQJRRbwgpiZMlyBHIkHDSYOCRREHaIExiPbTwee6a/ztlrVfGw1t5nn+6+fWfuzJ17sW5Jrb67zz77o2qtqn9V/de6wg+RfOAv/PUYQutBCGZGRIAEEcHBwQGq9XONzfcc47K/xv/8yhflLjw2AOlu3fhOiLsD1o60/QSEQwAh9ecelB8qQ1TR2e9mCBQos7+Bo2h4PVXA77J9fqgMoQRBVa6EowSFQKP+Sxmw6IBqHsRRD5Dqxu6m3NOGeOYjHwuPxPomOjIzRIRAsXCe/em/RqkqJiJY7uwQAhKCCKyHk2noewkOXv8BKkEAPWtW3WNT5Liq3+GrX3rxXZsn97Qh3NZkT1uBdS4aIIADgiNkLDaGMDIe1RkJgoUTzVACWNTzQ5QuvDqtFuxz6e7w2516l3f1bvflpnLfEDcRkXc3et9VrPD+n/zZOOFKfZAIVidHpPZEieB9f/ZjePPxiLF/9RpOqSeEcvnaVVBBApIoL37232ENCIUkjk5WlJDq2ky5tL/XIC5IKD5ktKlAY2C1Wk3PJnLEjrxOqEMo3/rtX7+juro/I+4RuauGkLjg9hLzX0CDnDeR03mAtu9q1DGvNcGefsZjBRA/c70NQDj72Z2Qu4qaXjtYI3uKBYgEh2vn6s5lAAYbWCx3OFkNuDhX9/ZRM8o6t28HFoBX/5pPCrkYJarr0t4YNJEDNARUUAJv5ky6wNUoCCHgMTBMyR+kGOikA+RdceDveox47Kc+HgB9ZB553wcpphCKauLhxx5nZfWRuhB29/YpMQLUxOd/7XNYqYp0NaxLoDrBzms3nqNIhZ0ljMXuToshiqiyd+VyrT0BpmuOD48wBBdQHPEyPeciTnjl6y8hDETskDolRyKaoV758j99R3X3rs8Ia2WFWvJxpL2cY4CRvL5oaM2Ro7mN5I5FUNrrb2khFCdR1IGhnh+Z0ISgFKUW+2RNjC7PDQ1BxJv70inHqM+nOEpfFqwNitTsHAp3Qt51Q2hTNAqB1REmGQRCSlMmpOhaaaIlaHXMToYUvCVoUB1MHdWlvdKUuG1ZTKeiX0hURCZ1vm3FDEDJKA4SWHi7/kVR6u3Ju26IESCKO0OAqqGeKEXY6a8QR0cAFHdk11ACieD1oxN0scfx4Um9gCodPSFKioJHwm3JeqiGsnAiHFFBneaSvI1qKNKx9kIn0WJENe4YmvvuEidpOWXqaC2n3CzLf7tyxw3xyI//lVAPNIS1KU9+4EeBipgefOoJxBLmivfBFz7/BdTbI4kzrNYkUVwUkeCxD32UTmvhSRHs8rIO4xBUlb7vJ9eDw2JnQdGMRMIis7vsiRhdiyLpIVybciMYTuZ5hPBTzz8zwbZ8soayQVBvvP792PM3gDpbd/f2EOsaAiv80W/+6luKIffziHtE7rghxDe32J7WPvncMQe4aNaHbH8/Tvv+m93/zPljT8LPeaa3InrOc9z6eW4md9w1FTISsPag6xfIdMugk56ii4qGHA4OB3b7JQDL5ZL1cIyboeEcrE/YWXYcD9W1uDtdBCGOIngELpkywdPAo4LNIrDOay4L0EocGGQxTIQQwXMmWE/PHaF4tO4eikdGZkNFLZGjI5tjnsjhGOXi0XSByI0nnw+fffv//u//8bbw8dXnfy4AdmLBkQmPPPYc6DFBojgcntTRIgHSLVHrkQjElCee+xDH1gM1T9jf3yciKqLRQndphzTWisTQThGDVBJuhcXOYirWWTiWBJGapJnAd1/+w9oIAkoID73nWTBBQ0im7PTdlGWr1riEFIiOH7z6Wrt2S/iWCRMIHSAMPXmd5fpkqgR89aUvs2Pg0dPzBp/7F//kQr2mwQdUl29H91tiLRi6rtC4hGuZmpMIpFIVLaGoGq4KMpDccHSj6Cj0nskIFhXVJPcJ3gqGtKQ3W0bUQZxovkZyghBcArdCiNZCX0NNWRNFFCMQygiOpxEt4dUQ0bp93qEt9wHofIVqYkDRUMwFR3Eb9VDdcmJF1sUt9ZYIIUW+5YlvXbSOJl1B6UAUIiha76WhhCqItnyiupCgNWTECWqyFwGB4yRkyiOqYusIVMQD8U0rb0iOWU3TtBhidZaMb5p83QaNUsRQqUnbKCGKSGEcQMUGAmOcEYMVkmRcHGGHIgmV1fR8gVJU0ajR8FaSiMTQ3ME7IWMJofiKkCUaV1FxioOXwro9lKjQdUs8pdoVi8xa8laZ4aQk0mJJBGQf6FtyBRVeJkkkUyAhEiQBGekyncD6hCR1kEsM7MjBFLyHCPascOQFJbOwjsXMRQ+rgW4xskCMXleVbNB8z+W8YEEmdEB4nYg1KU6m4L0jh3QYKs4gb2JGSL83KQ/gkef+XETUrLPzzDe/9uW3FDMmQxRhSA56BZeCRaIshBd+9APTuVcfv4FIndIhzuXr+7jXgGkiZKdl3o5iXLuynBIyQul6AxxH6QT61Pw6YKp854+/RkTBXAkrPLbM5PZ5L8bDTz+Keq6IDEFnA1dV2dnZGY9Y6BpNwwSTPvLEA+zlY5SCY6g7kBlnzEuPXCd7aYhQuWL/aCuM/+t/9svbuO/d7kTdl/PlHPhaW/F14Lz1WvyIGs5DcaP/nJ/rOjs5NqhkC6CHbnoGF/UwZjIDms2PV78/Fu1iCrzOebjfpqBdz1O8ltNPyej/gxq3bleSqm41VY5LB6nGjHiTLz2XY7kCrey8Lh2r5EgYIUGIMDTjuhQ8VhSq27IExBGp+YeT4YTUgh1Q/fMAfd8CcihS1pgJ0dBPhyEtCqyOjtD1YS1zq7O76DgiSA3BHK3X3FivkE4Rgi4JNqvp7u/vYsP36TzjLLiyd4nD4+9CC/fXlw9gh14Bhsyqh01yWdNgFuCttHJzfaaUEjOwwOPPfJjSHsliYHnpcsjsDn/y37a5Ppef+smtwf/Uj30USFgYpYP3feRDWFCJXlZzg6ZZHr7xAKIr1BMhTohPg0LkMpd3L1XcCpgUTAGx9rlQfAACCcEEdhY9ozbMl3zxt76Iaa24fk8KH//Fvz3FMBHhYJUbUhIsCjZz0/v5m3zy5/4MRZ2IS/yDX/qH9DP/8bPv/zvo7g7FBvAFUnzTTwc+/GMvIKY1/ji8+OKLqN4cFCWX7eKuhCAobgMa6wlj30xCBsQXjF5OoGajUnBJra5fuacb9wAaUZM6anaMOEJM0z+08pRSlFr0a5Nf2ssKgsT8yaubsRhdheHSnIUE0LWmTuvgeU+RTUcupHXvxoQueswXLbN2LGrxcFKcLSgB+ALFq/ubqUlj7nHHd765HhOwlUeMX9bSYZMBLnJRFT6O/n1iUdCjoaQCLkZNBmyDs1UoIggtx6AaY4wBEoHTsVZBwhDxytqbZsSmSTRyXIskQuq7pOLV2FPQknb9eihjrWvW31AM4s1RL5VWQpHbjwtzSSICurv5iymiVWFOz1qvMVxgySN7HE2ryRCrNmicgaLBoIc1KIcjpInOop7RnOj7cbp6LRlMTDwh1R5mTbwiWgQY4auTGt1eQlEJeo+WV4BHsEgGnisU74woeTJkzR0ge23FWoDKZkB21uFeRzrA0dHRxq0CfSf4yvGoAyQi0JlrWywWDLTBE4qZ4fmCGbFz5aGpDgaw2N2vuDiCIsYzf/pZdOYCXl5WTYUI+JIH3v8zW58//ePPNkUqkgpPvfeROsqkIBI8uL83nbvsa72mTkynSzoldC5s5TeGYKpTx01DUJVpFpkqikwzguh58PpltDVzwhKqm37EWoJelRr7FSXou43r2VmvODg+gKh+/tOf/vQW6exTn/oU4WPnzgnpt1z8zm7H7nS+8ot/4xOYbWicbxyvInQsI6b7/Yh7RW7bEFOgfBMQd8wub3X7t9uFrESDzRqIt5eq3nk+0/x9k3veInqpKtHYDYLQ90vyLJjvXX1iPBPHePzZp7Zc02OPPTx9Llq4dnm/hg8vKMHVS/30edcZqVEm3R1VxWjVWar/r3UiaRDbp3UM7rRAXKk2VsudU0JpfutWS6s5EhiXzLixt2Q0wI2re7zy7VdxqZXVvf0FeZgpLsF6yO18q85tZrtSYkNciODSpUtTfAL4zS/9F468xqbAWkKXZzSSaaRbQzOKzPBvyH77LUCwKsOUhcKGvCsmUDJLqaVoNQF3ls3mDrWIJy3RsVGxDZ6G1gUk0eCfVEO5NPhpY5et/oQXzDZkMBFpg+rm80xEmrIELydcms3Q1RsDe7s7pHAiKceZrSmWM6AGCBqKemwlxlv3jaDrOmKWmZ+sC0V7cKOIk3w9gJ4dPTWMVFbDnPbIhCzSdKbO2qHjvSoWEYrWxYJE64RNa9za2h7RLUNGK5NLqT2SIuPVqjFCxqSpzL9EEG1wjMPSqZM/Kq+JiuPzyJMqPeaKUGpfwtmmXrY+RBE7l0aj08va7F0253U+UMwobbZIfcJNW7iVWFZmdB5vvVUqPvYL6oiUgGybOTsmPePSKYlApSql1mvmVaDTPWNFfGxS+dbfx+OaPJ55qPYsN4kKIaClua76fFl9NgtzbSCR2Az74fxrXSSz+w/akdxQWTGvaY3vK55IohiwVmt5xAUV2NPV2U7rAxZJIJnnn3ti6hEAWL9pNUKiV2ndMUdQ+q4lZKGoUGtF1KlsuoGvoZtSRh3x1TWdm+W3GSFSeVIAPgQ7Ozu4e61CpUpz0VYr0qLs7VxqxlF6Bi4vlRhp+rKJFzfV+zSogpwzw7AZVb/w936Z1eoSxQYklP/+O7/FImSqHBy8st1eSNILs14MSY18EauwuQYjms87OKWTOmK9sS7qpCwQQpcc0Zlr0dqgHAsNSZTchkzEMK2JDh1bj2VDmTzFCCFqLWtMipIUhhBMtPYMcuBlNV3T1EjqtYMmdRlXqv4G2vOEKBZlKlHMcU4Zazbtr+s8UHzz+evDZQ7sOlCw6Djx/ZqFi086nMv9POIeET0PbW+tNThn7cBG4kJLBm+ef3Tmvudd7zYTg+BsjjLypDZ819vPG859rGgs9JCtXrgL+DmhIHnZnuYlvM3ugods0RABHn7oUaA2/9epcCltv+K1nbaOOYLMkqP1UBkS4Qw56GdY2pKQdDx2liromIxJrROOtSlU279bmRtDdIS7BtKK9c099N2CZ9//HL1WRaSU+NIX/xOUhvpy4Zc++TdZLCALdMND9LNxYqOupLYE3H3TXgBWq9WmpJ4XfOLv/gpvLK5CAwM/89GPsNNfJsUxLh3/+Nc+KT84o/6ZIU7nEaUUYoSDRA2WsyAi1oBWtB4Bw1Z2LVFJwgkBUZyOaLWkcMdbTuJVt9RGS6qYHptq+uPgOA0WRqCXI7BTM8x9w5dY5YxaR8EpdJTVGl8NLQ5Ar8YyDUiuVzQEC53Fg4unn6jipeklHbIyOODydP9lus4yDiDS1Ce/SM7AV0frVIrNX7Yeadp0hLa1hW9l5iPqKNoY1lErpkGZYCaA4VgYgpLV68J1URhX/Jx69jFDGNdLbEHV2Yt6+7uSavESMAbWAqG1twFQ2v0sa4O2MTPCWZFgy03XjGgNfglX6EqHpjzTVQUCyEC6tR3OGkLbBZRCYUzszn3naoBIW73c8V/m4OIULRDWDLQpK49opTIoZuOvGfV0vKgwdn7/eRa4OXnmjSfDRxjmBXMBHfOguiRsSDH1UG4tcx6vcaw9JivMlcEKHrMKhA4MgKvS5Vv3OJK7U2Z085JPKEWIqISuYXWCyMZeP4ix+e5Ydl78zK/PGjTwFz/2l5oegpSM9zz1FEQgWvu2+4y9DwUXikarNRWOh8NJpyFUmv0sAZRoLo9qZJky6UaDFGVs64ZkHnv8Bj6s62ApJyxeeO/kmiJ3LDywrquz233rXhExQd3xuI6ORpf52v/ie75gkSGr8W9+5e+zfmM9VQ5e/pOX2d81BqkLbv7yx/9W1GS03ufff/ZfbucRwzBgM0VHqSyOKZOVmsJPhhr7AS3bDdn21FNwDSWvBjQcDSdyYI1QDHVql1Ai2i4xKmx7m/GqoyuqXCUfO3wuhAoghAQdzRe2r2kJcimo1p5x6ZWd8Kkwl/SElHooI5F52wnrqPzxWIxNhgyrHLh2HKcKXI4OVuzmgwlH7vYFj0CiuqthZVhfl6edF37u5xH3iOhZ40xd6/b7ztTlZ+H1TfU0tr9zVsZ4c+73tnrbp+WtJCdnv6+N93Tu57P3ulWOlCiZMoMo+WTViIOBI3zvWwe1wd/k9de+0W7SQSQevn5jC0184TOfqTd2CFOWv/CJduyklHhgdQWormZvf5e+T0goSQsPPfgA3bq5Ii10naGmqC8IBroubcFaS5UmGdQRZbIhhpVhzWKxB+K1wiSFvLdAdSxKDnz9D7/Ber3GJVh0xnuffs9Gh1FIjWgXAiXHlqv6kScfZ9Xv0pcar1579dscznrO//X3/gCRJSFOcuXy1WtchGJb0W/mC5ublTBUCx6l8TqrLMpIm8mMm1HNLa+lFgUVYY1RmlO2ZAwlzwKgs1h0mLfrRKB5VVEWgDhmHSVKIwxUes1kdIm2ns7RlkRpTMxY1By0sjiWrrgHh+KIb6qqx+sVxQRzY519e0aJUDblpDrjZiO+s0TKhxAdoaVyt2bthBKGaFfL9iNAiJsX8VJnPatzTogZzIzZiHcdX8TbrLBTFbiJr0LWVKdkGCnaGuuRriKAlCnvoI2+KT9QR11bYbGWj83nk1/oVacRazLLhmEqLwiNttOuPfVLormVRvCeGBwxcpDmjadE3RdwhqoqP7BZShuImcNbRaNMzSBvgOBmS8WSyLCNoyXXB6bCutMuVLfQTKCyXbcffaGRsch0Pi6ZHQ3QZownzKW1VCpKi5lroW2YFVRao4sT0uGz+0fL3oOx6bQZszGN4FrbrY2jTRFdpTFaGwnNSa2506q3U6PIgdwUP4PSswqWen3uMhuw9VPBRalb2NUFMX6TcJi++51vYroz/WF1cowHLQN1zHSrzPDt3/+NLdP80fnX3VzvjcOANlVTx3uf/4n68Kp8+CdeILOCMDoTHr1xg35UhCQeeHAfZMA8IWSWfUfSzQjbWXRY5LpIxAe6ZBMRWIjWkw4IrXRKB2m8pxzB3tVraKruTYrz6qvHG0WLzAyhHB4cb+Vb67Lp42so33j5W7WP3mz1u7/3B7gaLkrnmc/86sVbRqQuLbbIAfUpAm3e1kTOsLjfipQSbT+lFbmkTRkhjAipfCNvPYEuEc2HZ4Hs0AUM0shkwrRnXyJNuYaE1yAcOmlinCUQ1dvMyGdQB8LY05YQ0NRqCU0FSBvw4zVkq+csXhdQhoxzrmvU0fq52QIvlcu10ltn1vfziHtEkpzJE6rvn2BiOGfPuT2RrWKRt5r92BuIDWmYzWmn8fcY3CeKgFBnQkidEOflP1Ohcj7uNuWKzbGcOqZRJsfgvD1u61w5X1x8ijf2JjyK3Hj6hdBZnvDKH//ObbZfzpdnPvxXQxkoLdTtLCs5QGWBYAxRi2ULVvzIT/88qxbNVBM3Hn0IWzS6CsJjj17Do/ZHpEtc6zs0ORZVJX3fY6Prk0zSStcvYuCFPiV0pmwRISIoGrU0UzZqXa/XrIZhMsSrr30fLxtD/IfP/lt6pFaOaXyw2aj5jc/987ekx2TF0XRntr6BusZCKYiNyKbtHhOruhmJJGBNkaCM/CdArEDK5CgEhjrkVKZtQDXArSekboiiBqFposuA1YWN0igxVtdenFnhOaZR4XXTrTHupEQZjlqoFlaeiFk+lRFSi3/ijSyjt+85UlZhcQEJ6+1KiFMQJARFpqKfAuLalvSCSEY8Td6iy4sWnLvK1A5vG6a0GRGV+lI335WJpjO6NI3G/0JJHshUa29FQ9K0rRySIXSL6rOlUhmwKORTjii0IF4TuunU21RlSjFQ7NbLT29bRsbCSNtpiVNdSdoQRzjm49Y+FWGEZIhE706RuvmVi2729tBxE6uo2Fwc19MJU9N0dGcKUTVLZ1oHXddgzxs/UddMRJ21Z2pFoQgZA+aY83b76u9oPHi78p4PfjSu7D8I1Bfae+KDDLpAS4ek4NEnn2BcEO+ArFZ4I5YFufJLR0Ms4Omnn6KUYSIHqLKBoJp45eWX8XUmNGMl87tf+e3JkGaGJCMEkmdW6yNkVoF46Qv/6h3V3T21JfVe31Ny3TjLRGEIQoPghLwyYh0UqeuwNRRvtNC6S0BCtPbGoWbuEQV0xHyy+R8NAHyglAFRbUXNmJpGQG3ttgQuUzPneBv51K3kfh5xj8g9NSOADdaX5scZUZJvIXlhU5Wtx9LynfG47sk3uaKpyNyCesuVNnnMeL+NyMxz16ZAue0YcCu55wxRGpYX6djlkN6PMFacHJ7wlRc/j5eKmqzfYbm7ByqY13JFznkqkGZ3/rNAtK3ixvUX0rYjXSfhwetPol2ii0w++T+89B8/d9di5j1liMptanQcHGHAQsmypLvUMSQDGRey1H0oia5WPQOwNM2oSMbgtW/cUGyrUzXa/zpYpo5MYaULdtrGv3dL7i1DeMEnRdc+goujUZtPfZmRE8zRptqtQsX039V4IxCfD+yzKEUzBSN52VpRejfknjIEukJHblDotGi8Qsq85cOTe91kS+QUV7f+soiKfPx8fq54IkVpNS5HL6TA33m5q3nEB//Un4+DVR2xx+sV169fxVe1DC4pOF6vyKUSw4Y44Vtf/+o9lfe8k3JXZ8QbR4c4CwhlkToil6ktGwXIQUJxBcu7F1/s/3O5n0fcI3JXZ4SSifbfkUnU2s457r5Re+5uML3T8v8AKlfCjsks/0YAAAAASUVORK5CYII=', shark: 'data:image/png;base64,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' };
for (const k in IMG) IMG[k].src = SPR[k];
document.querySelectorAll('[data-sk]').forEach(i => i.src = SPR[i.dataset.sk]);
const SC = { fish: .95, shark: .95 };
const BOX = { x1: 90, y1: 195, x2: 1190, y2: 775 };
const circles = [[640, 470, 112], [140, 700, 28], [205, 728, 26], [1110, 716, 28]];
const rects = [[110, 215, 84, 84], [1086, 215, 84, 84]];
const LAMPS = [[300, 215], [980, 215], [300, 760], [980, 760]];
const PORTS = [220, 480, 800, 1060];
function free(x, y) {
  if (x < BOX.x1 || x > BOX.x2 || y < BOX.y1 || y > BOX.y2) return false;
  for (const [cx, cy, r] of circles) if (Math.hypot(x - cx, y - cy) < r + 14) return false;
  for (const [rx, ry, w, h] of rects) if (x > rx - 14 && x < rx + w + 14 && y > ry - 14 && y < ry + h + 14) return false;
  return true;
}
/* ---------- Âm thanh (tạo bằng code, không cần file) ---------- */
const A = {};
function tone(type, f1, f2, dur, vol, delay = 0) {
  if (!A.c) return;
  const o = A.c.createOscillator(), g = A.c.createGain(), t = A.c.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .1); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(A.m); o.start(t); o.stop(t + dur + .05);
}
A.bub = () => tone('sine', 300 + Math.random() * 200, 900 + Math.random() * 500, .09, .07);
A.creak = () => { tone('sawtooth', 95, 55, .9, .03); tone('sawtooth', 140, 80, .7, .02, .15); };
A.ping = () => tone('sine', 880, 870, 2.2, .04);
A.join = () => { tone('sine', 520, 520, .18, .08); tone('sine', 780, 780, .25, .08, .12); };
function audioStart() {
  if (A.c) return;
  const x = A.c = new (window.AudioContext || window.webkitAudioContext)(), m = A.m = x.createGain();
  m.gain.value = .7; m.connect(x.destination);
  const n = x.sampleRate * 4, buf = x.createBuffer(1, n, x.sampleRate), d = buf.getChannelData(0); let l = 0;
  for (let i = 0; i < n; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; }
  const src = x.createBufferSource(); src.buffer = buf; src.loop = true;
  const lp = x.createBiquadFilter(); lp.frequency.value = 420; const g = x.createGain(); g.gain.value = .55;
  src.connect(lp); lp.connect(g); g.connect(m); src.start();
  const lfo = x.createOscillator(), lg = x.createGain(); lfo.frequency.value = .1; lg.gain.value = 160;
  lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
  [55, 55.6, 82.4].forEach(f => { const o = x.createOscillator(), og = x.createGain(); o.frequency.value = f; og.gain.value = .04; o.connect(og); og.connect(m); o.start(); });
  const rep = (fn, a, b) => setTimeout(() => { fn(); rep(fn, a, b); }, a + Math.random() * b);
  rep(A.creak, 7000, 9000); rep(A.ping, 18000, 14000);
}
/* ---------- Nền sảnh: vẽ 1 lần ---------- */
const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
function buildBG() {
  const b = bg.getContext('2d'), r = rng(11);
  b.fillStyle = '#050f17'; b.fillRect(0, 0, W, H);
  for (let y = 170; y < 800; y += 34) {
    let x = 40 - r() * 110;
    while (x < W - 40) {
      const w = 110 + r() * 170;
      b.fillStyle = `hsl(${22 + r() * 10},${30 + r() * 14}%,${20 + r() * 10}%)`; b.fillRect(x, y, w, 33);
      b.strokeStyle = 'rgba(0,0,0,.2)';
      for (let k = 0; k < 3; k++) { const gy = y + 7 + k * 9 + r() * 3; b.beginPath(); b.moveTo(x + 5, gy); b.lineTo(x + w - 5, gy + r() * 3 - 1.5); b.stroke(); }
      b.fillStyle = 'rgba(0,0,0,.4)'; b.fillRect(x, y, 2, 33); x += w;
    }
    b.fillStyle = 'rgba(0,0,0,.45)'; b.fillRect(40, y + 32, W - 80, 2);
  }
  for (let i = 0; i < 22; i++) { // rêu
    const x = 100 + r() * 1080, y = 200 + r() * 560, d = 40 + r() * 90, g = b.createRadialGradient(x, y, 0, x, y, d);
    g.addColorStop(0, 'rgba(40,130,90,.22)'); g.addColorStop(1, 'rgba(40,130,90,0)'); b.fillStyle = g; b.fillRect(x - d, y - d, d * 2, d * 2);
  }
  b.fillStyle = '#5a1a22'; b.beginPath(); b.roundRect(380, 280, 520, 380, 40); b.fill(); // thảm
  b.strokeStyle = '#c9a24a'; b.lineWidth = 5; b.beginPath(); b.roundRect(396, 296, 488, 348, 30); b.stroke();
  b.lineWidth = 2; b.beginPath(); b.roundRect(410, 310, 460, 320, 22); b.stroke();
  const plank = (x, y, w, h) => { b.fillStyle = `hsl(${22 + r() * 8},28%,${11 + r() * 7}%)`; b.fillRect(x, y, w, h); b.fillStyle = 'rgba(0,0,0,.5)'; b.fillRect(x, y, 2, h); };
  for (let x = 30; x < W - 30; x += 44) { plank(x, 30, 43, 140); plank(x, 800, 43, 30); }
  for (let y = 170; y < 800; y += 44) { plank(30, y, 52, 43); plank(W - 82, y, 52, 43); }
  [[0, 160, W, 40, 0, 1], [0, 760, W, 42, 1, 0]].forEach(([x, y, w, h, u]) => {
    const g = b.createLinearGradient(0, y, 0, y + h); g.addColorStop(u ? 1 : 0, 'rgba(0,0,0,.55)'); g.addColorStop(u ? 0 : 1, 'rgba(0,0,0,0)'); b.fillStyle = g; b.fillRect(x, y, w, h);
  });
  for (const px of PORTS) { // cửa sổ tròn
    const g = b.createRadialGradient(px, 96, 4, px, 100, 40); g.addColorStop(0, '#5fd0e8'); g.addColorStop(1, '#07425e');
    b.fillStyle = g; b.beginPath(); b.arc(px, 100, 38, 0, 7); b.fill();
    b.fillStyle = 'rgba(2,30,45,.55)'; b.beginPath(); b.ellipse(px + r() * 14 - 7, 100 + r() * 16 - 8, 9, 4, 0, 0, 7); b.fill();
    b.strokeStyle = '#b8903c'; b.lineWidth = 9; b.beginPath(); b.arc(px, 100, 43, 0, 7); b.stroke();
    b.strokeStyle = '#6b4f1c'; b.lineWidth = 2; b.beginPath(); b.arc(px, 100, 49, 0, 7); b.stroke();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; b.fillStyle = '#8a6a2a'; b.beginPath(); b.arc(px + Math.cos(a) * 46, 100 + Math.sin(a) * 46, 2.5, 0, 7); b.fill(); }
    b.strokeStyle = 'rgba(255,255,255,.35)'; b.lineWidth = 3; b.beginPath(); b.arc(px, 100, 28, 3.6, 4.6); b.stroke();
  }
  b.font = '12px system-ui'; // cửa ra (sắp có)
  [[30, 'Khoang máy', 92, 'left'], [W - 82, 'Boong tàu', W - 92, 'right']].forEach(([x, t, tx, al]) => {
    b.fillStyle = '#02080d'; b.fillRect(x, 430, 52, 100); b.strokeStyle = '#b8903c'; b.lineWidth = 4; b.strokeRect(x, 430, 52, 100);
    b.fillStyle = 'rgba(255,230,160,.75)'; b.textAlign = al; b.fillText(t, tx, 476); b.fillStyle = 'rgba(255,230,160,.4)'; b.fillText('sắp có', tx, 492);
  });
  b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.arc(646, 480, 112, 0, 7); b.fill(); // bàn họp
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + .5; b.fillStyle = '#4a2c18'; b.strokeStyle = '#1c0f08'; b.lineWidth = 3; b.beginPath(); b.arc(640 + Math.cos(a) * 138, 470 + Math.sin(a) * 138, 20, 0, 7); b.fill(); b.stroke(); }
  const tg = b.createRadialGradient(640, 450, 10, 640, 470, 100); tg.addColorStop(0, '#9a6a3a'); tg.addColorStop(1, '#4d2f18');
  b.fillStyle = tg; b.beginPath(); b.arc(640, 470, 100, 0, 7); b.fill();
  b.strokeStyle = 'rgba(0,0,0,.25)'; b.lineWidth = 2; [80, 60, 40].forEach(rr => { b.beginPath(); b.arc(640, 470, rr, 0, 7); b.stroke(); });
  b.strokeStyle = '#b8903c'; b.lineWidth = 4; b.beginPath(); b.arc(640, 470, 100, 0, 7); b.stroke();
  b.fillStyle = '#6a0e11'; b.beginPath(); b.arc(640, 472, 27, 0, 7); b.fill(); b.fillStyle = '#e0272c'; b.beginPath(); b.arc(640, 468, 21, 0, 7); b.fill();
  b.fillStyle = '#fff'; b.font = 'bold 12px system-ui'; b.textAlign = 'center'; b.fillText('HỌP', 640, 472);
  for (const [x, y, s] of [[110, 215, 84], [1086, 215, 84]]) { // thùng gỗ
    b.fillStyle = 'rgba(0,0,0,.35)'; b.fillRect(x + 6, y + 8, s, s); b.fillStyle = '#8a5a2b'; b.fillRect(x, y, s, s);
    b.strokeStyle = '#3a2410'; b.lineWidth = 4; b.strokeRect(x + 2, y + 2, s - 4, s - 4);
    b.lineWidth = 3; b.beginPath(); b.moveTo(x, y); b.lineTo(x + s, y + s); b.moveTo(x + s, y); b.lineTo(x, y + s); b.stroke();
  }
  for (const [x, y, rr] of [[140, 700, 28], [205, 728, 26], [1110, 716, 28]]) { // thùng phuy
    b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.arc(x + 5, y + 7, rr, 0, 7); b.fill();
    b.fillStyle = '#6b4220'; b.beginPath(); b.arc(x, y, rr, 0, 7); b.fill();
    b.strokeStyle = '#2a190c'; b.lineWidth = 3; [rr, rr * .7, rr * .4].forEach(q => { b.beginPath(); b.arc(x, y, q, 0, 7); b.stroke(); });
  }
  for (const [x, y] of LAMPS) { b.fillStyle = '#3a2a10'; b.beginPath(); b.arc(x, y, 12, 0, 7); b.fill(); b.fillStyle = '#ffcf6a'; b.beginPath(); b.arc(x, y, 7, 0, 7); b.fill(); }
}
buildBG();
const lc = document.createElement('canvas'); lc.width = W; lc.height = H; const lg = lc.getContext('2d');
function hole(x, y, rad, a) {
  const g = lg.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  lg.fillStyle = g; lg.fillRect(x - rad, y - rad, rad * 2, rad * 2);
}
function weed(x, y, dir, len, t, seed) {
  for (let k = 0; k < 3; k++) {
    const sw = Math.sin(t * 1.2 + seed + k) * 14, bx = x + (k - 1) * 9;
    ctx.strokeStyle = `hsl(${125 + k * 12},55%,${24 + k * 5}%)`; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, y); ctx.quadraticCurveTo(bx + sw * .6, y + dir * len * .5, bx + sw, y + dir * (len - k * 10)); ctx.stroke();
  }
}
/* ---------- Nhân vật: cá uốn lượn theo từng lát cắt ---------- */
function drawFish(skin, x, y, face, ph, mv, tilt) {
  const img = IMG[skin]; if (!img.complete || !img.naturalWidth) return;
  const w = img.naturalWidth, h = img.naturalHeight, s = SC[skin], amp = (mv ? 3.8 : 1.4) * s;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y + h * s / 2 + 8, w * s * .4, 7, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(face, 1); ctx.rotate(tilt * .22); ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < w; i++) { // i=0 là đuôi, đuôi lắc mạnh nhất, đầu gần như đứng yên
    const u = i / w, dy = Math.sin(ph - u * 5) * amp * Math.pow(1 - u, 1.6);
    ctx.drawImage(img, i, 0, 1, h, (i - w / 2) * s, -h * s / 2 + dy, s + .8, h * s);
  }
  ctx.restore();
}
function tag(name, x, y) {
  ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
  const tw = ctx.measureText(name).width + 14; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(x - tw / 2, y - 12, tw, 20, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(name, x, y + 3);
}
/* ---------- Trạng thái, mạng, điều khiển ---------- */
const me = { id: 0, name: '', skin: 'fish', x: 640, y: 680, face: 1, mv: 0, ph: 0, vy: 0 };
const others = new Map(); let started = false, ws, view = { s: 1, ox: 0, oy: 0 }, ptr = null;
const keys = {}; addEventListener('keydown', e => keys[e.key.toLowerCase()] = 1); addEventListener('keyup', e => keys[e.key.toLowerCase()] = 0);
c.addEventListener('pointerdown', e => { ptr = e; }); c.addEventListener('pointermove', e => { if (ptr) ptr = e; });
addEventListener('pointerup', () => ptr = null);
function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => ws.send(JSON.stringify({ t: 'join', name: me.name, skin: me.skin }));
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.t === 'init') { me.id = m.id; me.x = m.x; me.y = m.y; others.clear(); m.players.forEach(add); }
    else if (m.t === 'join') { if (m.p.id !== me.id) { add(m.p); A.join(); } }
    else if (m.t === 'leave') others.delete(m.id);
    else if (m.t === 'skin') { const o = others.get(m.id); if (o) o.skin = m.skin; }
    else if (m.t === 'state') m.s.forEach(([id, x, y, f, mv]) => { const o = others.get(id); if (o) { o.tx = x; o.ty = y; o.face = f; o.mv = mv; } });
  };
  ws.addEventListener('message', e => meetMsg(JSON.parse(e.data)));
  ws.onclose = () => setTimeout(connect, 1500);
}
function add(p) { if (p.id !== me.id) others.set(p.id, { ...p, tx: p.x, ty: p.y, ph: Math.random() * 6, vy: 0 }); }
function setSkin(k) {
  me.skin = k; document.querySelectorAll('#hud .sk').forEach(b => b.classList.toggle('on', b.dataset.s === k));
  if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'skin', skin: k }));
}
let pick = 'fish';
document.querySelectorAll('.skins button').forEach(b => b.onclick = () => { pick = b.dataset.s; document.querySelectorAll('.skins button').forEach(x => x.classList.toggle('on', x === b)); });
document.querySelectorAll('#hud .sk').forEach(b => b.onclick = () => setSkin(b.dataset.s));
$('go').onclick = () => {
  me.name = ($('name').value.trim() || 'Cá ' + (10 + Math.random() * 89 | 0)).slice(0, 12); me.skin = pick;
  $('join').hidden = true; $('hud').hidden = false; setSkin(pick); audioStart(); started = true;
  if (location.protocol !== 'file:') connect();
};
$('mute').onclick = () => { if (!A.m) return; const off = A.m.gain.value > 0; A.m.gain.value = off ? 0 : .7; $('mute').textContent = 'Âm thanh: ' + (off ? 'tắt' : 'bật'); };
function resize() { const d = devicePixelRatio || 1; c.width = innerWidth * d; c.height = innerHeight * d; }
resize(); addEventListener('resize', resize);
/* ---------- Vòng lặp ---------- */
const dust = Array.from({ length: 46 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2, v: 6 + Math.random() * 10 }));
const bubs = []; let last = performance.now(), T = 0, sendT = 0, bubT = 0, cntT = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt;
  if (started) {
    let dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
    if (ptr) { const d = devicePixelRatio || 1, wx = (ptr.clientX * d - view.ox) / view.s, wy = (ptr.clientY * d - view.oy) / view.s; if (Math.hypot(wx - me.x, wy - me.y) > 14) { dx = wx - me.x; dy = wy - me.y; } }
    const m = Math.hypot(dx, dy); me.mv = m > 0 ? 1 : 0; me.vy = 0;
    if (m > 0) {
      dx /= m; dy /= m; const sp = 210 * dt;
      if (free(me.x + dx * sp, me.y)) me.x += dx * sp; if (free(me.x, me.y + dy * sp)) me.y += dy * sp;
      if (Math.abs(dx) > .1) me.face = dx > 0 ? 1 : -1; me.vy = dy;
      bubT -= dt; if (bubT < 0) { bubT = .3; A.bub(); bubs.push({ x: me.x - me.face * 30, y: me.y - 8, r: 2 + Math.random() * 3, l: 1 }); }
    }
    me.ph += dt * (me.mv ? 11 : 3);
    sendT -= dt; if (sendT < 0 && ws && ws.readyState === 1) { sendT = .05; ws.send(JSON.stringify({ t: 'pos', x: me.x | 0, y: me.y | 0, face: me.face, mv: me.mv })); }
    cntT -= dt; if (cntT < 0) { cntT = 1; $('cnt').textContent = others.size + 1; }
  }
  for (const o of others.values()) {
    const px = o.x, py = o.y; o.x += (o.tx - o.x) * Math.min(1, dt * 12); o.y += (o.ty - o.y) * Math.min(1, dt * 12);
    o.vy = Math.max(-1, Math.min(1, (o.y - py) / (dt * 210 || 1))); o.ph += dt * (o.mv ? 11 : 3);
    if (o.mv && Math.random() < dt * 3) bubs.push({ x: o.x - o.face * 30, y: o.y - 8, r: 2 + Math.random() * 3, l: 1 });
  }
  for (const b of bubs) { b.y -= 45 * dt; b.x += Math.sin(T * 3 + b.y) * .3; b.l -= dt * .7; }
  for (let i = bubs.length - 1; i >= 0; i--) if (bubs[i].l <= 0) bubs.splice(i, 1);
  render(); requestAnimationFrame(frame);
}
function render() {
  const s = Math.min(c.width / W, c.height / H); view = { s, ox: (c.width - W * s) / 2, oy: (c.height - H * s) / 2 };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#030a10'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.setTransform(s, 0, 0, s, view.ox, view.oy); ctx.drawImage(bg, 0, 0);
  ctx.globalCompositeOperation = 'lighter'; // ánh sáng gợn nước trên sàn
  for (let i = 0; i < 12; i++) {
    const x = (i * 173 + T * (10 + i % 4 * 5)) % (W - 160) + 80, y = 210 + (i * 97 + Math.sin(T * .5 + i) * 30) % 540, rad = 50 + i % 3 * 22, g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(90,200,220,.07)'); g.addColorStop(1, 'rgba(90,200,220,0)'); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  ctx.globalCompositeOperation = 'source-over';
  [[110, 796], [150, 796], [330, 796], [960, 796], [1130, 796], [1170, 796]].forEach(([x, y], i) => weed(x, y, -1, 56 + i % 3 * 16, T, i * 1.7));
  [[100, 172], [1180, 172]].forEach(([x, y], i) => weed(x, y, 1, 50, T, i * 2.3));
  ctx.fillStyle = 'rgba(255,255,255,.22)'; for (const d of dust) { d.y -= d.v * (1 / 60); if (d.y < 0) d.y = H; ctx.beginPath(); ctx.arc(d.x + Math.sin(T + d.y * .02) * 6, d.y, d.r, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(200,240,255,.4)'; for (const b of bubs) { ctx.globalAlpha = Math.max(0, b.l); ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  const list = [...others.values()]; if (started) list.push(me); list.sort((a, b) => a.y - b.y);
  for (const p of list) { drawFish(p.skin, p.x, p.y, p.face, p.ph, p.mv, p.vy); }
  for (const p of list) tag(p.name, p.x, p.y - 52);
  ctx.globalCompositeOperation = 'lighter'; // tia sáng từ cửa sổ
  for (const px of PORTS) {
    const sw = Math.sin(T * .6 + px) * 18, a = .07 + Math.sin(T * .9 + px * .3) * .025, g = ctx.createLinearGradient(0, 150, 0, 620);
    g.addColorStop(0, `rgba(120,220,255,${a * 2})`); g.addColorStop(1, 'rgba(120,220,255,0)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(px - 30, 150); ctx.lineTo(px + 30, 150); ctx.lineTo(px + 120 + sw, 620); ctx.lineTo(px - 20 + sw, 620); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  lg.globalCompositeOperation = 'source-over'; lg.fillStyle = 'rgba(2,12,22,.28)'; lg.fillRect(0, 0, W, H); lg.globalCompositeOperation = 'destination-out';
  LAMPS.forEach(([x, y], i) => hole(x, y, 270, .8 + Math.sin(T * 2.3 + i * 1.9) * .08)); hole(640, 470, 200, .35);
  for (const p of list) hole(p.x, p.y, 180, .9);
  ctx.drawImage(lc, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  LAMPS.forEach(([x, y], i) => { const g = ctx.createRadialGradient(x, y, 0, x, y, 150), f = .16 + Math.sin(T * 2.3 + i * 1.9) * .03; g.addColorStop(0, `rgba(255,170,70,${f})`); g.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = g; ctx.fillRect(x - 150, y - 150, 300, 300); });
  ctx.globalCompositeOperation = 'source-over';
}
requestAnimationFrame(frame);

/* ---------- Họp khẩn: bấm nút đỏ giữa bàn (E hoặc chạm) ---------- */
const meet = { on: false, vote: null, t: 0, timer: 0 };
const near = () => started && !meet.on && Math.hypot(me.x - 640, me.y - 470) < 150;
function pressMeet() {
  if (!near()) return;
  if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'meet' })); else openMeet(me.name, 40);
}
addEventListener('keydown', e => { if (meet.on) e.stopImmediatePropagation(); else if (e.key.toLowerCase() === 'e') pressMeet(); }, true);
$('prompt').onclick = pressMeet;
c.addEventListener('click', e => { const d = devicePixelRatio || 1; if (Math.hypot((e.clientX * d - view.ox) / view.s - 640, (e.clientY * d - view.oy) / view.s - 470) < 40) pressMeet(); });
setInterval(() => { $('prompt').hidden = !near(); }, 150);
function addLog(name, text) { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = name + ': '; d.append(b, text); $('mlog').append(d); $('mlog').scrollTop = 1e6; }
function renderMP() {
  $('mp').innerHTML = '';
  [...[{ id: me.id, name: me.name, skin: me.skin }, ...others.values()], { id: 0, name: 'Bỏ qua', skin: '' }].forEach(p => {
    const b = document.createElement('button'); b.className = meet.vote === p.id ? 'v on' : 'v';
    b.innerHTML = (p.skin ? `<img src="${SPR[p.skin]}">` : '<i>⏭</i>') + '<span></span>'; b.lastChild.textContent = p.name;
    b.onclick = () => { if (meet.vote !== null) return; meet.vote = p.id; renderMP(); if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'vote', to: p.id })); };
    $('mp').append(b);
  });
}
function openMeet(by, secs) {
  meet.on = true; meet.vote = null; meet.t = secs; Object.keys(keys).forEach(k => keys[k] = 0); ptr = null;
  $('mres').hidden = true; $('mlog').innerHTML = ''; $('mby').textContent = ' · ' + by + ' bấm nút'; $('mt').textContent = secs; $('meet').hidden = false; $('prompt').hidden = true; renderMP(); A.ping();
  clearInterval(meet.timer); meet.timer = setInterval(() => { meet.t--; $('mt').textContent = Math.max(0, meet.t); if (meet.t <= 0 && !(ws && ws.readyState === 1)) endMeet({ out: null }); }, 1000);
}
function endMeet(m) {
  clearInterval(meet.timer); $('mres').hidden = false; $('mres').textContent = m.out ? m.out + ' bị cả tàu bỏ phiếu (demo: chưa loại thật)' : 'Không ai bị loại';
  setTimeout(() => { meet.on = false; $('meet').hidden = true; }, 3500);
}
function meetMsg(m) { if (m.t === 'meet') openMeet(m.name, m.secs); else if (m.t === 'chat') addLog(m.name, m.text); else if (m.t === 'meetend') endMeet(m); }
function sendChat() { const t = $('mi').value.trim(); if (!t) return; $('mi').value = ''; if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'chat', text: t })); else addLog(me.name, t); }
$('ms').onclick = sendChat; $('mi').onkeydown = e => { if (e.key === 'Enter') sendChat(); };
