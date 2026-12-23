import {fileURLToPath} from 'node:url';
import{officialPreviewDefinition}from'./official-product-preview-evidence.mjs';
import {STANDARD588_DECK} from './fixtures/standard588.mjs';
import {STANDARD587_DECK} from './fixtures/standard587.mjs';
import {STANDARD586_DECK} from './fixtures/standard586.mjs';
import {STANDARD585_DECK} from './fixtures/standard585.mjs';
import {STANDARD584_DECK} from './fixtures/standard584.mjs';
import {STANDARD583_DECK} from './fixtures/standard583.mjs';
import {STANDARD582_DECK} from './fixtures/standard582.mjs';
import {STANDARD581_DECK} from './fixtures/standard581.mjs';
import {STANDARD580_DECK} from './fixtures/standard580.mjs';
import {STANDARD579_DECK} from './fixtures/standard579.mjs';
import {STANDARD577_DECK} from './fixtures/standard577.mjs';
import {STANDARD576_DECK} from './fixtures/standard576.mjs';
import {STANDARD575_DECK} from './fixtures/standard575.mjs';
import {STANDARD574_DECK} from './fixtures/standard574.mjs';
import {STANDARD573_DECK} from './fixtures/standard573.mjs';
import {STANDARD572_DECKS} from './fixtures/standard572.mjs';
import {STANDARD571_DECKS} from './fixtures/standard571.mjs';
import {STANDARD570_DECKS} from './fixtures/standard570.mjs';
import {STANDARD569_DECKS} from './fixtures/standard569.mjs';
import {STANDARD568_DECKS} from './fixtures/standard568.mjs';
import {STANDARD567_DECKS} from './fixtures/standard567.mjs';
import {STANDARD566_DECKS} from './fixtures/standard566.mjs';
import {STANDARD565_DECKS} from './fixtures/standard565.mjs';
import {STANDARD564_DECKS} from './fixtures/standard564.mjs';
import {STANDARD563_DECKS} from './fixtures/standard563.mjs';
import {STANDARD562_DECKS} from './fixtures/standard562.mjs';
import {STANDARD561_DECKS} from './fixtures/standard561.mjs';
import {STANDARD560_DECKS} from './fixtures/standard560.mjs';
import {STANDARD559_DECKS} from './fixtures/standard559.mjs';
import {STANDARD558_DECKS} from './fixtures/standard558.mjs';
import {STANDARD557_DECKS} from './fixtures/standard557.mjs';
import {STANDARD556_DECKS} from './fixtures/standard556.mjs';
import {STANDARD555_DECKS} from './fixtures/standard555.mjs';
import {STANDARD554_DECKS} from './fixtures/standard554.mjs';
import {STANDARD553_DECKS} from './fixtures/standard553.mjs';
import {STANDARD552_DECKS} from './fixtures/standard552.mjs';
import {STANDARD551_DECKS} from './fixtures/standard551.mjs';
import {STANDARD550_DECKS} from './fixtures/standard550.mjs';
import {STANDARD549_DECKS} from './fixtures/standard549.mjs';
import {STANDARD548_DECKS} from './fixtures/standard548.mjs';
import {STANDARD547_DECKS} from './fixtures/standard547.mjs';
import {STANDARD546_DECKS} from './fixtures/standard546.mjs';
import {STANDARD545_DECKS} from './fixtures/standard545.mjs';
import {STANDARD544_DECKS} from './fixtures/standard544.mjs';
import {STANDARD543_DECKS} from './fixtures/standard543.mjs';
import {STANDARD542_DECKS} from './fixtures/standard542.mjs';
import {STANDARD541_DECKS} from './fixtures/standard541.mjs';
import {STANDARD540_DECKS} from './fixtures/standard540.mjs';
import {STANDARD539_DECKS} from './fixtures/standard539.mjs';
import {STANDARD538_DECKS} from './fixtures/standard538.mjs';
import {STANDARD537_DECKS} from './fixtures/standard537.mjs';
import {STANDARD536_DECKS} from './fixtures/standard536.mjs';
import {STANDARD535_DECKS} from './fixtures/standard535.mjs';
import {STANDARD534_DECKS} from './fixtures/standard534.mjs';
import {STANDARD533_DECKS} from './fixtures/standard533.mjs';
import {STANDARD532_DECKS} from './fixtures/standard532.mjs';
import {STANDARD531_DECKS} from './fixtures/standard531.mjs';
import {STANDARD530_DECKS} from './fixtures/standard530.mjs';
import {STANDARD529_DECKS} from './fixtures/standard529.mjs';
import {STANDARD528_DECKS} from './fixtures/standard528.mjs';
import {STANDARD527_DECKS} from './fixtures/standard527.mjs';
import {STANDARD526_DECKS} from './fixtures/standard526.mjs';
import {STANDARD525_DECKS} from './fixtures/standard525.mjs';
import {STANDARD524_DECKS} from './fixtures/standard524.mjs';
import {STANDARD523_DECKS} from './fixtures/standard523.mjs';
import {STANDARD522_DECKS} from './fixtures/standard522.mjs';
import {STANDARD521_DECKS} from './fixtures/standard521.mjs';
import {STANDARD520_DECKS} from './fixtures/standard520.mjs';
import {STANDARD519_DECKS} from './fixtures/standard519.mjs';
import {STANDARD518_DECKS} from './fixtures/standard518.mjs';
import {STANDARD517_DECKS} from './fixtures/standard517.mjs';
import {STANDARD516_DECKS} from './fixtures/standard516.mjs';
import {STANDARD515_DECKS} from './fixtures/standard515.mjs';
import {STANDARD514_DECKS} from './fixtures/standard514.mjs';
import {STANDARD513_DECKS} from './fixtures/standard513.mjs';
import {STANDARD512_DECKS} from './fixtures/standard512.mjs';
import {STANDARD511_DECKS} from './fixtures/standard511.mjs';
import {STANDARD510_DECKS} from './fixtures/standard510.mjs';
import {STANDARD509_DECKS} from './fixtures/standard509.mjs';
import {STANDARD508_DECKS} from './fixtures/standard508.mjs';
import {STANDARD507_DECKS} from './fixtures/standard507.mjs';
import {STANDARD506_DECKS} from './fixtures/standard506.mjs';
import {STANDARD505_DECKS} from './fixtures/standard505.mjs';
import {STANDARD504_DECKS} from './fixtures/standard504.mjs';
import {STANDARD503_DECKS} from './fixtures/standard503.mjs';
import {STANDARD502_DECKS} from './fixtures/standard502.mjs';
import {STANDARD501_DECKS} from './fixtures/standard501.mjs';
import {STANDARD500_DECKS} from './fixtures/standard500.mjs';
import {STANDARD499_DECKS} from './fixtures/standard499.mjs';
import {STANDARD498_DECKS} from './fixtures/standard498.mjs';
import {STANDARD497_DECKS} from './fixtures/standard497.mjs';
import {STANDARD496_DECKS} from './fixtures/standard496.mjs';
import {STANDARD495_DECKS} from './fixtures/standard495.mjs';
import {STANDARD494_DECKS} from './fixtures/standard494.mjs';
import {STANDARD493_DECKS} from './fixtures/standard493.mjs';
import {STANDARD492_DECKS} from './fixtures/standard492.mjs';
import {STANDARD491_DECKS} from './fixtures/standard491.mjs';
import {STANDARD490_DECKS} from './fixtures/standard490.mjs';
import {STANDARD489_DECKS} from './fixtures/standard489.mjs';
import {STANDARD488_DECKS} from './fixtures/standard488.mjs';
import {STANDARD487_DECKS} from './fixtures/standard487.mjs';
import {STANDARD486_DECKS} from './fixtures/standard486.mjs';
import {STANDARD485_DECKS} from './fixtures/standard485.mjs';
import {STANDARD484_DECKS} from './fixtures/standard484.mjs';
import {STANDARD483_DECKS} from './fixtures/standard483.mjs';
import {STANDARD482_DECKS} from './fixtures/standard482.mjs';
import {STANDARD481_DECKS} from './fixtures/standard481.mjs';
import {STANDARD480_DECKS} from './fixtures/standard480.mjs';
import {STANDARD479_DECKS} from './fixtures/standard479.mjs';
import {STANDARD478_DECKS} from './fixtures/standard478.mjs';
import {STANDARD477_DECKS} from './fixtures/standard477.mjs';
import {STANDARD476_DECKS} from './fixtures/standard476.mjs';
import {STANDARD475_DECKS} from './fixtures/standard475.mjs';
import {STANDARD474_DECKS} from './fixtures/standard474.mjs';
import {STANDARD473_DECKS} from './fixtures/standard473.mjs';
import {STANDARD472_DECKS} from './fixtures/standard472.mjs';
import {STANDARD471_DECKS} from './fixtures/standard471.mjs';
import {STANDARD470_DECKS} from './fixtures/standard470.mjs';
import {STANDARD469_DECKS} from './fixtures/standard469.mjs';
import {STANDARD468_DECKS} from './fixtures/standard468.mjs';
import {STANDARD467_DECKS} from './fixtures/standard467.mjs';
import {STANDARD466_DECKS} from './fixtures/standard466.mjs';
import {STANDARD465_DECKS} from './fixtures/standard465.mjs';
import {STANDARD464_DECKS} from './fixtures/standard464.mjs';
import {STANDARD463_DECKS} from './fixtures/standard463.mjs';
import {STANDARD462_DECKS} from './fixtures/standard462.mjs';
import {STANDARD461_DECKS} from './fixtures/standard461.mjs';
import {STANDARD460_DECKS} from './fixtures/standard460.mjs';
import {STANDARD459_DECKS} from './fixtures/standard459.mjs';
import {STANDARD458_DECKS} from './fixtures/standard458.mjs';
import {STANDARD457_DECKS} from './fixtures/standard457.mjs';
import {STANDARD456_DECKS} from './fixtures/standard456.mjs';
import {STANDARD455_DECKS} from './fixtures/standard455.mjs';
import {STANDARD454_DECKS} from './fixtures/standard454.mjs';
import {STANDARD453_DECKS} from './fixtures/standard453.mjs';
import {STANDARD452_DECKS} from './fixtures/standard452.mjs';
import {STANDARD451_DECKS} from './fixtures/standard451.mjs';
import {STANDARD450_DECKS} from './fixtures/standard450.mjs';
import {STANDARD449_DECKS} from './fixtures/standard449.mjs';
import {STANDARD448_DECKS} from './fixtures/standard448.mjs';
import {STANDARD447_DECKS} from './fixtures/standard447.mjs';
import {STANDARD446_DECKS} from './fixtures/standard446.mjs';
import {STANDARD445_DECKS} from './fixtures/standard445.mjs';
import {STANDARD444_DECKS} from './fixtures/standard444.mjs';
import {STANDARD443_DECKS} from './fixtures/standard443.mjs';
import {STANDARD442_DECKS} from './fixtures/standard442.mjs';
import {STANDARD441_DECKS} from './fixtures/standard441.mjs';
import {STANDARD440_DECKS} from './fixtures/standard440.mjs';
import {STANDARD439_DECKS} from './fixtures/standard439.mjs';
import {STANDARD438_DECKS} from './fixtures/standard438.mjs';
import {STANDARD437_DECKS} from './fixtures/standard437.mjs';
import {STANDARD436_DECKS} from './fixtures/standard436.mjs';
import {STANDARD435_DECKS} from './fixtures/standard435.mjs';
import {STANDARD434_DECKS} from './fixtures/standard434.mjs';
import {STANDARD433_DECKS} from './fixtures/standard433.mjs';
import {STANDARD432_DECKS} from './fixtures/standard432.mjs';
import {STANDARD431_DECKS} from './fixtures/standard431.mjs';
import {STANDARD430_DECKS} from './fixtures/standard430.mjs';
import {STANDARD429_DECKS} from './fixtures/standard429.mjs';
import {STANDARD428_DECKS} from './fixtures/standard428.mjs';
import {STANDARD427_DECKS} from './fixtures/standard427.mjs';
import {STANDARD426_DECKS} from './fixtures/standard426.mjs';
import {STANDARD425_DECKS} from './fixtures/standard425.mjs';
import {STANDARD424_DECKS} from './fixtures/standard424.mjs';
import {STANDARD423_DECKS} from './fixtures/standard423.mjs';
import {STANDARD422_DECKS} from './fixtures/standard422.mjs';
import {STANDARD421_DECKS} from './fixtures/standard421.mjs';
import {STANDARD420_DECKS} from './fixtures/standard420.mjs';
import {STANDARD419_DECKS} from './fixtures/standard419.mjs';
import {STANDARD418_DECKS} from './fixtures/standard418.mjs';
import {STANDARD417_DECKS} from './fixtures/standard417.mjs';
import {STANDARD416_DECKS} from './fixtures/standard416.mjs';
import {STANDARD415_DECKS} from './fixtures/standard415.mjs';
import {STANDARD414_DECKS} from './fixtures/standard414.mjs';
import {STANDARD413_DECKS} from './fixtures/standard413.mjs';
import {STANDARD412_DECKS} from './fixtures/standard412.mjs';
import {STANDARD411_DECKS} from './fixtures/standard411.mjs';
import {STANDARD410_DECKS} from './fixtures/standard410.mjs';
import {STANDARD409_DECKS} from './fixtures/standard409.mjs';
import {STANDARD408_DECKS} from './fixtures/standard408.mjs';
import {STANDARD407_DECKS} from './fixtures/standard407.mjs';
import {STANDARD406_DECKS} from './fixtures/standard406.mjs';
import {STANDARD405_DECKS} from './fixtures/standard405.mjs';
import {STANDARD404_DECKS} from './fixtures/standard404.mjs';
import {REQUESTED403_DECK} from './fixtures/requested403.mjs';
import {STANDARD402_DECKS} from "./fixtures/standard402.mjs";
import {STANDARD401_DECKS} from "./fixtures/standard401.mjs";
import {STANDARD400_DECKS} from "./fixtures/standard400.mjs";
import {STANDARD399_DECKS} from "./fixtures/standard399.mjs";
import {STANDARD398_DECKS} from './fixtures/standard398.mjs';
import {STANDARD397_DECKS} from './fixtures/standard397.mjs';
import {STANDARD396_DECKS} from './fixtures/standard396.mjs';
import {REQUESTED395_DECK} from './fixtures/requested395.mjs';
import {REQUESTED394_DECK} from './fixtures/requested394.mjs';
import {REQUESTED393_DECKS} from './fixtures/requested393.mjs';
import {STANDARD392_DECK} from './fixtures/standard392.mjs';
import {STANDARD391_DECK} from './fixtures/standard391.mjs';
import {STANDARD390_DECK} from './fixtures/standard390.mjs';
import {STANDARD389_DECK} from './fixtures/standard389.mjs';
import {STANDARD388_DECK} from './fixtures/standard388.mjs';
import {STANDARD387_DECK} from './fixtures/standard387.mjs';
import {STANDARD386_DECK} from './fixtures/standard386.mjs';
import {STANDARD385_DECK} from './fixtures/standard385.mjs';
import {STANDARD384_DECK} from './fixtures/standard384.mjs';
import {STANDARD383_DECK} from './fixtures/standard383.mjs';
import {STANDARD382_DECK} from './fixtures/standard382.mjs';
import {STANDARD381_DECK} from './fixtures/standard381.mjs';
import {STANDARD380_DECK} from './fixtures/standard380.mjs';
import {STANDARD379_DECK} from './fixtures/standard379.mjs';
import {STANDARD378_DECK} from './fixtures/standard378.mjs';
import {STANDARD377_DECK} from './fixtures/standard377.mjs';
import {STANDARD376_DECK} from './fixtures/standard376.mjs';
import {STANDARD375_DECK} from './fixtures/standard375.mjs';
import {STANDARD374_DECK} from './fixtures/standard374.mjs';
import {STANDARD373_DECK} from './fixtures/standard373.mjs';
import {STANDARD372_DECK} from './fixtures/standard372.mjs';
import {STANDARD371_DECK} from './fixtures/standard371.mjs';
import {STANDARD370_DECK} from './fixtures/standard370.mjs';
import {STANDARD369_DECK} from './fixtures/standard369.mjs';
import {STANDARD368_DECK} from './fixtures/standard368.mjs';
import {STANDARD367_DECK} from './fixtures/standard367.mjs';
import {STANDARD366_DECK} from './fixtures/standard366.mjs';
import {STANDARD365_DECK} from './fixtures/standard365.mjs';
import {STANDARD364_DECK} from './fixtures/standard364.mjs';
import {STANDARD363_DECK} from './fixtures/standard363.mjs';
import {STANDARD362_DECK} from './fixtures/standard362.mjs';
import {STANDARD361_DECK} from './fixtures/standard361.mjs';
import {STANDARD360_DECK} from './fixtures/standard360.mjs';
import {STANDARD359_DECK} from './fixtures/standard359.mjs';
import {STANDARD358_DECK} from './fixtures/standard358.mjs';
import {STANDARD357_DECK} from './fixtures/standard357.mjs';
import {STANDARD356_DECK} from './fixtures/standard356.mjs';
import {STANDARD355_DECK} from './fixtures/standard355.mjs';
import {STANDARD354_DECK} from './fixtures/standard354.mjs';
import {STANDARD353_DECK} from './fixtures/standard353.mjs';
import {STANDARD352_DECK} from './fixtures/standard352.mjs';
import {STANDARD351_DECK} from './fixtures/standard351.mjs';
import {STANDARD350_DECK} from './fixtures/standard350.mjs';
import {STANDARD349_DECK} from './fixtures/standard349.mjs';
import {STANDARD348_DECK} from './fixtures/standard348.mjs';
import {STANDARD347_DECK} from './fixtures/standard347.mjs';
import {STANDARD346_DECK} from './fixtures/standard346.mjs';
import {STANDARD345_DECK} from './fixtures/standard345.mjs';
import {STANDARD344_DECK} from './fixtures/standard344.mjs';
import {STANDARD343_DECK} from './fixtures/standard343.mjs';
import {STANDARD342_DECK} from './fixtures/standard342.mjs';
import {STANDARD341_DECK} from './fixtures/standard341.mjs';
import {STANDARD340_DECK} from './fixtures/standard340.mjs';
import {STANDARD339_DECK} from './fixtures/standard339.mjs';
import {REQUESTED338_DECK} from './fixtures/requested338.mjs';
import {STANDARD337_DECKS} from './fixtures/standard337.mjs';
import {STANDARD336_DECKS} from './fixtures/standard336.mjs';
import {STANDARD335_DECKS} from './fixtures/standard335.mjs';
import {STANDARD334_DECKS} from './fixtures/standard334.mjs';
import {STANDARD333_DECKS} from './fixtures/standard333.mjs';
import {STANDARD332_DECKS} from './fixtures/standard332.mjs';
import {STANDARD331_DECKS} from './fixtures/standard331.mjs';
import {STANDARD330_DECKS} from './fixtures/standard330.mjs';
import {STANDARD329_DECKS} from './fixtures/standard329.mjs';
import {STANDARD328_DECKS} from './fixtures/standard328.mjs';
import {STANDARD327_DECKS} from './fixtures/standard327.mjs';
import {STANDARD326_DECKS} from './fixtures/standard326.mjs';
import {STANDARD325_DECKS} from './fixtures/standard325.mjs';
import {STANDARD324_DECKS} from './fixtures/standard324.mjs';
import {STANDARD323_DECKS} from './fixtures/standard323.mjs';
import {STANDARD322_DECKS} from './fixtures/standard322.mjs';
import {REQUESTED321_DECK} from './fixtures/requested321.mjs';
import {REQUESTED320_DECK} from './fixtures/requested320.mjs';
import {STANDARD319_DECK} from './fixtures/standard319.mjs';
import {STANDARD318_DECKS} from './fixtures/standard318.mjs';
import {STANDARD317_DECK} from './fixtures/standard317.mjs';
import {STANDARD316_DECK} from './fixtures/standard316.mjs';
import {STANDARD315_DECK} from './fixtures/standard315.mjs';
import {STANDARD314_DECKS} from './fixtures/standard314.mjs';
import {STANDARD313_DECK} from './fixtures/standard313.mjs';
import {STANDARD312_DECK} from './fixtures/standard312.mjs';
import {STANDARD311_DECK} from './fixtures/standard311.mjs';
import {STANDARD310_DECK} from './fixtures/standard310.mjs';
import {STANDARD309_DECK} from './fixtures/standard309.mjs';
import {STANDARD308_DECK} from './fixtures/standard308.mjs';
import {STANDARD307_DECK} from './fixtures/standard307.mjs';
import {STANDARD306_DECK} from './fixtures/standard306.mjs';
import {STANDARD305_DECK} from './fixtures/standard305.mjs';
import {STANDARD304_DECK} from './fixtures/standard304.mjs';
import {STANDARD303_DECK} from './fixtures/standard303.mjs';
import {STANDARD302_DECK} from './fixtures/standard302.mjs';
import {STANDARD301_DECK} from './fixtures/standard301.mjs';
import {STANDARD300_DECK} from './fixtures/standard300.mjs';
import {STANDARD299_DECK} from './fixtures/standard299.mjs';
import {STANDARD298_DECK} from './fixtures/standard298.mjs';
import {STANDARD297_DECK} from './fixtures/standard297.mjs';
import {STANDARD296_DECK} from './fixtures/standard296.mjs';
import {STANDARD295_DECK} from './fixtures/standard295.mjs';
import {STANDARD294_DECK} from './fixtures/standard294.mjs';
import {STANDARD293_DECK} from './fixtures/standard293.mjs';
import {STANDARD292_DECK} from './fixtures/standard292.mjs';
import {STANDARD291_DECK} from './fixtures/standard291.mjs';
import {STANDARD290_DECK} from './fixtures/standard290.mjs';
import {STANDARD289_DECK} from './fixtures/standard289.mjs';
import {STANDARD288_DECK} from './fixtures/standard288.mjs';
import {STANDARD287_DECK} from './fixtures/standard287.mjs';
import {STANDARD286_DECK} from './fixtures/standard286.mjs';
import {STANDARD285_DECK} from './fixtures/standard285.mjs';
import {STANDARD284_DECK} from './fixtures/standard284.mjs';
import {STANDARD283_DECK} from './fixtures/standard283.mjs';
import {STANDARD282_DECK} from './fixtures/standard282.mjs';
import {STANDARD281_DECK} from './fixtures/standard281.mjs';
import {STANDARD280_DECK} from './fixtures/standard280.mjs';
import {STANDARD279_DECK} from './fixtures/standard279.mjs';
import {STANDARD278_DECK} from './fixtures/standard278.mjs';
import {STANDARD277_DECK} from './fixtures/standard277.mjs';
import {STANDARD276_DECK} from './fixtures/standard276.mjs';
import {STANDARD275_DECK} from './fixtures/standard275.mjs';
import {STANDARD274_DECKS} from './fixtures/standard274.mjs';
import {STANDARD273_DECK} from './fixtures/standard273.mjs';
import {STANDARD272_DECK} from './fixtures/standard272.mjs';
import {STANDARD271_DECK} from './fixtures/standard271.mjs';
import {STANDARD270_DECK} from './fixtures/standard270.mjs';
import {STANDARD269_DECK} from './fixtures/standard269.mjs';
import {STANDARD268_DECK} from './fixtures/standard268.mjs';
import {STANDARD267_DECK} from './fixtures/standard267.mjs';
import {STANDARD266_DECK} from './fixtures/standard266.mjs';
import {STANDARD265_DECK} from './fixtures/standard265.mjs';
import {STANDARD264_DECK} from './fixtures/standard264.mjs';
import {STANDARD263_DECK} from './fixtures/standard263.mjs';
import {STANDARD262_DECK} from './fixtures/standard262.mjs';
import {STANDARD261_DECK} from './fixtures/standard261.mjs';
import {STANDARD260_DECK} from './fixtures/standard260.mjs';
import {STANDARD259_DECK} from './fixtures/standard259.mjs';
import {STANDARD258_DECK} from './fixtures/standard258.mjs';
import {STANDARD257_DECK} from './fixtures/standard257.mjs';
import{resolveCharacterDecks}from'../dist/character-challenge.js';
import{CHARACTER_ERAS}from'../dist/character-roster.js';
import {STANDARD256_DECK} from './fixtures/standard256.mjs';
import {STANDARD255_DECK} from './fixtures/standard255.mjs';
import {STANDARD254_DECK} from './fixtures/standard254.mjs';
import {STANDARD253_DECK} from './fixtures/standard253.mjs';
import {STANDARD252_DECK} from './fixtures/standard252.mjs';
import {STANDARD251_DECK} from './fixtures/standard251.mjs';
import {STANDARD250_DECK} from './fixtures/standard250.mjs';
import {STANDARD249_DECK} from './fixtures/standard249.mjs';
import {STANDARD248_DECK} from './fixtures/standard248.mjs';
import {STANDARD247_DECK} from './fixtures/standard247.mjs';
import {STANDARD246_DECK} from './fixtures/standard246.mjs';
import {STANDARD245_DECK} from './fixtures/standard245.mjs';
import {STANDARD244_DECK} from './fixtures/standard244.mjs';
import {STANDARD243_DECK} from './fixtures/standard243.mjs';
import {STANDARD242_DECK} from './fixtures/standard242.mjs';
import {STANDARD241_DECK} from './fixtures/standard241.mjs';
import {STANDARD240_DECK} from './fixtures/standard240.mjs';
import {STANDARD239_DECK} from './fixtures/standard239.mjs';
import {STANDARD238_DECK} from './fixtures/standard238.mjs';
import {STANDARD237_DECK} from './fixtures/standard237.mjs';
import {STANDARD236_DECK} from './fixtures/standard236.mjs';
import {STANDARD235_DECK} from './fixtures/standard235.mjs';
import {STANDARD234_DECK} from './fixtures/standard234.mjs';
import {STANDARD233_DECK} from './fixtures/standard233.mjs';
import {STANDARD232_DECK} from './fixtures/standard232.mjs';
import {STANDARD231_DECK} from './fixtures/standard231.mjs';
import {STANDARD230_DECK} from './fixtures/standard230.mjs';
import {STANDARD229_DECK} from './fixtures/standard229.mjs';
import {STANDARD228_DECK} from './fixtures/standard228.mjs';
import {STANDARD227_DECK} from './fixtures/standard227.mjs';
import {STANDARD226_DECK} from './fixtures/standard226.mjs';
import {STANDARD225_DECK} from './fixtures/standard225.mjs';
import {STANDARD224_DECK} from './fixtures/standard224.mjs';
import {STANDARD223_DECK} from './fixtures/standard223.mjs';
import {STANDARD222_DECK} from './fixtures/standard222.mjs';
import {STANDARD221_DECK} from './fixtures/standard221.mjs';
import {STANDARD220_DECK} from './fixtures/standard220.mjs';
import {STANDARD219_DECK} from './fixtures/standard219.mjs';
import {STANDARD218_DECK} from './fixtures/standard218.mjs';
import {STANDARD217_DECK} from './fixtures/standard217.mjs';
import {STANDARD216_DECK} from './fixtures/standard216.mjs';
import {STANDARD215_DECK} from './fixtures/standard215.mjs';
import {STANDARD214_DECK} from "./fixtures/standard214.mjs";
import {MARS213_DECK} from "./fixtures/mars213.mjs";
import {STANDARD212_DECKS} from "./fixtures/standard212.mjs";
import {STANDARD211_DECKS} from "./fixtures/standard211.mjs";
import {STANDARD210_DECKS} from './fixtures/standard210.mjs';
import {STANDARD209_DECKS} from './fixtures/standard209.mjs';
import {STANDARD208_DECKS} from './fixtures/standard208.mjs';
import {STANDARD207_DECKS} from './fixtures/standard207.mjs';
import {STANDARD206_DECKS} from './fixtures/standard206.mjs';
import {STANDARD205_DECKS} from './fixtures/standard205.mjs';
import {STANDARD204_DECKS} from './fixtures/standard204.mjs';
import {STANDARD203_DECKS} from './fixtures/standard203.mjs';
import {TABOO202_DECK} from './fixtures/taboo202.mjs';
import {STANDARD201_DECKS} from './fixtures/standard201.mjs';
import {STANDARD200_DECKS} from './fixtures/standard200.mjs';
import {STANDARD199_DECKS} from './fixtures/standard199.mjs';
import {STANDARD198_DECKS} from './fixtures/standard198.mjs';
import {STANDARD197_DECKS} from './fixtures/standard197.mjs';
import {STANDARD196_DECKS} from './fixtures/standard196.mjs';
import {STANDARD195_DECKS} from './fixtures/standard195.mjs';
import {STANDARD194_DECKS} from './fixtures/standard194.mjs';
import {STANDARD193_DECKS} from './fixtures/standard193.mjs';
import {STANDARD192_DECKS} from './fixtures/standard192.mjs';
import {STANDARD191_DECKS} from './fixtures/standard191.mjs';
import {STANDARD190_DECKS} from './fixtures/standard190.mjs';
import {STANDARD189_DECKS} from './fixtures/standard189.mjs';
import {STANDARD188_DECKS} from './fixtures/standard188.mjs';
import {STANDARD187_DECKS} from './fixtures/standard187.mjs';
import {STANDARD186_DECKS} from './fixtures/standard186.mjs';
import {STANDARD185_DECKS} from './fixtures/standard185.mjs';
import {STANDARD184_DECKS} from './fixtures/standard184.mjs';
import {STANDARD183_DECKS} from './fixtures/standard183.mjs';
import {STANDARD182_DECKS} from './fixtures/standard182.mjs';
import {STANDARD181_DECKS} from './fixtures/standard181.mjs';
import {STANDARD180_DECKS} from './fixtures/standard180.mjs';
import {STANDARD179_DECKS} from './fixtures/standard179.mjs';
import {STANDARD178_DECKS} from './fixtures/standard178.mjs';
import {STANDARD177_DECKS} from './fixtures/standard177.mjs';
import {STANDARD176_DECKS} from './fixtures/standard176.mjs';
import {STANDARD175_DECKS} from './fixtures/standard175.mjs';
import {STANDARD174_DECKS} from './fixtures/standard174.mjs';
import {STANDARD173_DECKS} from './fixtures/standard173.mjs';
import {STANDARD172_DECKS} from './fixtures/standard172.mjs';
import {STANDARD171_DECKS} from './fixtures/standard171.mjs';
import {STANDARD170_DECKS} from './fixtures/standard170.mjs';
import {STANDARD169_DECKS} from './fixtures/standard169.mjs';
import {STANDARD168_DECKS} from './fixtures/standard168.mjs';
import {PHOTO167_DECKS} from './fixtures/photo167.mjs';
import {STANDARD166_DECKS} from './fixtures/standard166.mjs';
import {STANDARD165_DECKS} from './fixtures/standard165.mjs';
import {UTILITY164_DECKS} from './fixtures/utility164.mjs';
import {UTILITY163_DECKS} from './fixtures/utility163.mjs';
import {UTILITY162_DECKS} from './fixtures/utility162.mjs';
import {UTILITY161_DECKS} from './fixtures/utility161.mjs';
import {UTILITY160_DECKS} from './fixtures/utility160.mjs';
import {UTILITY159_DECKS} from './fixtures/utility159.mjs';
import {UTILITY158_DECKS} from './fixtures/utility158.mjs';
import {UTILITY157_DECKS} from './fixtures/utility157.mjs';
import {UTILITY156_DECKS} from './fixtures/utility156.mjs';
import {UTILITY155_DECKS} from './fixtures/utility155.mjs';
import {UTILITY154_DECKS} from './fixtures/utility154.mjs';
import {UTILITY153_DECKS} from './fixtures/utility153.mjs';
import {UTILITY152_DECKS} from './fixtures/utility152.mjs';
import {UTILITY151_DECKS} from './fixtures/utility151.mjs';
import {UTILITY150_DECKS} from './fixtures/utility150.mjs';
import {UTILITY149_DECKS} from './fixtures/utility149.mjs';
import {UTILITY148_DECKS} from './fixtures/utility148.mjs';
import {UTILITY147_DECKS} from './fixtures/utility147.mjs';
import {UTILITY146_DECKS} from './fixtures/utility146.mjs';
import {UTILITY145_DECKS} from './fixtures/utility145.mjs';
import {UTILITY144_DECKS} from './fixtures/utility144.mjs';
import {UTILITY143_DECKS} from './fixtures/utility143.mjs';
import {UTILITY142_DECKS} from './fixtures/utility142.mjs';
import {UTILITY141_DECKS} from './fixtures/utility141.mjs';
import {UTILITY140_DECKS} from './fixtures/utility140.mjs';
import {UTILITY139_DECKS} from './fixtures/utility139.mjs';
import {UTILITY138_DECKS} from './fixtures/utility138.mjs';
import {UTILITY137_DECKS} from './fixtures/utility137.mjs';
import {UTILITY136_DECKS} from './fixtures/utility136.mjs';
import {UTILITY135_DECKS} from './fixtures/utility135.mjs';
import {UTILITY134_DECKS} from './fixtures/utility134.mjs';
import {UTILITY133_DECKS} from './fixtures/utility133.mjs';
import {UTILITY132_DECKS} from './fixtures/utility132.mjs';
import {UTILITY131_DECKS} from './fixtures/utility131.mjs';
import {UTILITY130_DECKS} from './fixtures/utility130.mjs';
import {UTILITY129_DECKS} from './fixtures/utility129.mjs';
import {UTILITY128_DECKS} from './fixtures/utility128.mjs';
import {UTILITY127_DECKS} from './fixtures/utility127.mjs';
import {UTILITY126_DECKS} from './fixtures/utility126.mjs';
import {UTILITY125_DECKS} from './fixtures/utility125.mjs';
import {UTILITY124_DECKS} from './fixtures/utility124.mjs';
import {UTILITY123_DECKS} from './fixtures/utility123.mjs';
import {UTILITY122_DECKS} from './fixtures/utility122.mjs';
import {UTILITY121_DECKS} from './fixtures/utility121.mjs';
import {UTILITY120_DECKS} from './fixtures/utility120.mjs';
import {UTILITY119_DECKS} from './fixtures/utility119.mjs';
import {UTILITY118_DECKS} from './fixtures/utility118.mjs';
import {UTILITY117_DECKS} from './fixtures/utility117.mjs';
import {UTILITY116_DECKS} from './fixtures/utility116.mjs';
import {UTILITY115_DECKS} from './fixtures/utility115.mjs';
import {UTILITY114_DECKS} from './fixtures/utility114.mjs';
import {UTILITY113_DECKS} from './fixtures/utility113.mjs';
import {UTILITY112_DECKS} from './fixtures/utility112.mjs';
import {UTILITY111_DECKS} from './fixtures/utility111.mjs';
import {UTILITY110_DECKS} from './fixtures/utility110.mjs';
import {UTILITY109_DECKS} from './fixtures/utility109.mjs';
import {UTILITY108_DECKS} from './fixtures/utility108.mjs';
import {UTILITY107_DECKS} from './fixtures/utility107.mjs';
import {UTILITY106_DECKS} from './fixtures/utility106.mjs';
import {PHOTO_OCTOBER_DECKS,PHOTO_OCTOBER_28_DECKS} from '../tools/fixtures/photo-october-decks.js';
import {resolveChampions} from '../dist/champions.js';
import {PHOTO_REVISED_TWO} from './fixtures/photo-revised-two.mjs';
import {PHOTO_REVISED_THREE} from './fixtures/photo-revised-three.mjs';
import {APP_VERSION} from '../dist/app-updates.js';
import {PHOTO_FIFTEEN_DECKS} from './fixtures/photo-fifteen-decks.mjs';
import {PHOTO_SIX_DECKS} from './fixtures/photo-six-decks.mjs';
import {PHOTO_HIKARISMA} from './fixtures/photo-hikarisma.mjs';
import {PHOTO_KENJI_MUGEN} from './fixtures/photo-kenji-mugen.mjs';
import{PHOTO_PHOENIX}from'./fixtures/photo-phoenix.mjs';
import{PHOTO_DARK_MADO}from'./fixtures/photo-dark-mado.mjs';
import{CARD_IMAGES}from'../dist/card-images.js';
import{PHOTO_WATER_MADO}from'./fixtures/photo-water-mado.mjs';
import{PHOTO_BOLSHACK}from'./fixtures/photo-bolshack.mjs';
import{resolveHeroDecks,resolveRivalDecks}from'../dist/hero-challenge.js';
import{resolveEnvironmentDecks}from'../dist/environment.js';
import{setCards,validateDeck,ENGINE_VERSION}from'../dist/engine.js';
import{validateDetails}from'./detail-validation.mjs';
import{decodeFingerprint}from'../dist/card-fingerprint.js';
import{resolveStarter25Decks}from'../dist/starter25.js';
import{readdir,readFile}from'node:fs/promises';import{spawnSync}from'node:child_process';import{createCatalogue,nameKey}from'../dist/catalogue.js';
for(const folder of ['dist','tools','server','netlify/functions'])for(const file of(await readdir(new URL('../'+folder+'/',import.meta.url))).filter(x=>/\.m?js$/.test(x))){const r=spawnSync(process.execPath,['--check',fileURLToPath(new URL('../'+folder+'/'+encodeURIComponent(file),import.meta.url))],{stdio:'inherit'});if(r.status)process.exit(r.status);}
const release=JSON.parse(await readFile(new URL('../dist/release.json',import.meta.url),'utf8')),pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));if(release.version!==APP_VERSION||pkg.version!==APP_VERSION||release.engineVersion!==ENGINE_VERSION)throw Error('公開版のバージョンが一致しません');console.log('Checked release manifest v'+APP_VERSION);
const snapshot=JSON.parse(await readFile(new URL('../dist/catalogue.json',import.meta.url),'utf8')),supported=JSON.parse(await readFile(new URL('../dist/cards.json',import.meta.url),'utf8')).cards;
const previewDefinitions=JSON.parse(await readFile(new URL('./official-product-preview-definitions.json',import.meta.url),'utf8'));
function reviewedPreviewCard(c){const row=previewDefinitions[c.id];if(!row||row.source!==c.source||row.name!==c.name||!supported.some(x=>x.id===c.id))return false;officialPreviewDefinition({...row,spec:supported.find(x=>x.id===c.id)});return true;}
const imageIndex=JSON.parse(await readFile(new URL('../dist/image-index.json',import.meta.url),'utf8')),imageIds=new Set(imageIndex.entries.map(e=>e[0])),canonicalIds=new Set(snapshot.cards.map(c=>c.id));
if(imageIndex.schemaVersion!==1||imageIndex.nameCount!==imageIds.size||imageIndex.printCount!==imageIndex.entries.length)throw Error('画像照合データの件数が一致しません');
for(const[id,signature,printId]of imageIndex.entries){if(!canonicalIds.has(id)||!printId)throw Error('画像照合のカードIDが不正です');decodeFingerprint(signature);}
console.log(`Image matching covers ${imageIds.size} names; other names use OCR and review.`);
if(snapshot.previewOnly||snapshot.processedRecordCount!==snapshot.officialResultCount||snapshot.namedRecordCount+snapshot.unnamedRecords.length!==snapshot.officialResultCount)throw Error('公式一覧の取り込みが完了していません');
const details=JSON.parse(await readFile(new URL('../dist/details.json',import.meta.url),'utf8')),detailStats=validateDetails(details,snapshot),registry=createCatalogue(snapshot,supported,details);if(registry.cards.length!==snapshot.registeredNameCount||registry.cards.length<10000)throw Error('カード名件数が一致しません');if(new Set(registry.cards.map(c=>nameKey(c.name))).size!==registry.cards.length)throw Error('同名カードが重複しています');for(const c of supported)if(registry.get(c.id)?.name!==c.name||!registry.get(c.id)?.supported)throw Error('既存の対戦用カードIDが変わっています：'+c.id);for(const c of registry.cards){if(!/^https:\/\/dm\.takaratomy\.co\.jp\/card\/detail\/\?id=/.test(c.source)&&!reviewedPreviewCard(c))throw Error('カードの出典がありません：'+c.name);if(!registry.get(c.id))throw Error('カードIDが不正です');}for(const id of Object.keys(snapshot.aliases))if(!registry.get(id))throw Error('再録カードIDの移行先がありません');console.log(`Checked ${registry.cards.length} canonical names, ${detailStats.faces} faces with card information, ${detailStats.partial} records with official blank fields, ${supported.length} implemented cards.`);
const {GOD_CREATURE_NAMES2466}=await import('../dist/god-creature-names2466.js');
const godChoices=new Set(GOD_CREATURE_NAMES2466);
const missingGodNames=details.cards.flatMap(c=>(c.faces||[]).filter(f=>f.typeText?.includes('クリーチャー')&&!godChoices.has(f.name)).map(f=>f.name));
if(missingGodNames.length)throw Error('中央G・リンク360の候補が不足しています。node tools/build-god-creature-names2466.mjs で更新してください。'+missingGodNames.slice(0,5).join('、'));

for(const id of imageIds)if(registry.get(id)?.id!==id)throw Error('画像照合の正規カードIDが一致しません：'+id);
const starters=resolveStarter25Decks(registry);console.log(`Checked ${starters.length} official starter decks; ${starters.filter(d=>!registry.coverage(d).unsupported).length} with complete effect coverage.`);

setCards(supported);const environments=resolveEnvironmentDecks(registry);for(const d of environments){const errors=validateDeck(d);if(errors.length)throw Error(d.name+'：'+errors.join(' / '));}console.log(`Checked ${environments.length} environment decks with complete effect coverage.`);

const championData=JSON.parse(await readFile(new URL('../dist/champion-decks.json',import.meta.url),'utf8')),championManifest=JSON.parse(await readFile(new URL('../tools/champion-sources-v0.97.0.json',import.meta.url),'utf8'));if(JSON.stringify(championData)!==JSON.stringify(championManifest))throw Error('公式優勝リストの照合記録が一致しません');const champions=resolveChampions(championData,registry);for(const r of champions.records.filter(r=>r.playable))if(validateDeck(r.deck).length)throw Error('対戦可能な優勝リストを確認してください');console.log('Checked '+champions.records.length+' intact official champion recipes; '+champions.records.filter(r=>r.playable).length+' battle-ready; '+champions.gaps.length+' source gaps retained explicitly.');

const heroes=resolveHeroDecks(JSON.parse(await readFile(new URL('../dist/hero-decks.json',import.meta.url),'utf8')),registry);for(const d of heroes){const errors=validateDeck(d);if(errors.length)throw Error(d.name+'：'+errors.join(' / '));}console.log(`Checked ${heroes.length} protagonist challenge decks with forty supported cards each.`);

const rivals=resolveRivalDecks(JSON.parse(await readFile(new URL('../dist/rival-decks.json',import.meta.url),'utf8')),registry);for(const d of rivals){const errors=validateDeck(d);if(errors.length)throw Error(d.name+'：'+errors.join(' / '));}console.log(`Checked ${rivals.length} rival challenge decks with forty supported cards each.`);

const characters=resolveCharacterDecks(JSON.parse(await readFile(new URL('../dist/character-decks.json',import.meta.url),'utf8')),registry);for(const d of characters){const errors=validateDeck(d);if(errors.length)throw Error(d.name+'：'+errors.join(' / '));}if(heroes.length+rivals.length+characters.length!==100||CHARACTER_ERAS.flatMap(e=>e.bosses).length!==18)throw Error('キャラクター構成が一致しません');console.log('Checked 100 character decks, including 18 unlockable bosses.');

if(validateDeck(PHOTO_BOLSHACK).length||registry.coverage(PHOTO_BOLSHACK).unsupported)throw Error('画像の40枚が未対応です');console.log('Checked the screenshot Bolshack deck: 40 supported copies.');

if(validateDeck(PHOTO_WATER_MADO).length||registry.coverage(PHOTO_WATER_MADO).unsupported)throw Error('画像の水魔導具40枚が未対応です');console.log('Checked the screenshot water-mado deck: 40 supported copies.');

if(Object.keys(CARD_IMAGES).length!==supported.length||supported.some(c=>!/^https:\/\/dm\.takaratomy\.co\.jp\/wp-content\/card\/cardimage\/[A-Za-z0-9_.+$-]+\.(jpg|png|webp)$/.test(CARD_IMAGES[c.id]||'')&&!(reviewedPreviewCard(c)&&previewDefinitions[c.id].image===CARD_IMAGES[c.id])))throw Error('実カード画像の参照が不足しています');console.log('Checked actual card image URLs for all '+supported.length+' supported cards.');

if(validateDeck(PHOTO_DARK_MADO).length||registry.coverage(PHOTO_DARK_MADO).unsupported)throw Error('画像の闇魔導具40枚が未対応です');console.log('Checked the screenshot dark-mado deck: 40 supported copies.');

if(validateDeck(PHOTO_PHOENIX).length||registry.coverage(PHOTO_PHOENIX).unsupported)throw Error('画像のフェニックス40枚が未対応です');console.log('Checked the screenshot Phoenix deck: 40 supported copies.');

if(validateDeck(PHOTO_KENJI_MUGEN).length||registry.coverage(PHOTO_KENJI_MUGEN).unsupported)throw Error('画像のケンジ・キングダム40枚が未対応です');console.log('Checked the screenshot Kenji/Mugen deck:22 identities and40 supported physical cards.');

if(validateDeck(PHOTO_HIKARISMA).length||registry.coverage(PHOTO_HIKARISMA).unsupported)throw Error('画像のヒカリスマ40枚が未対応です');console.log('Checked the screenshot Hikarisma deck:14 identities and40 supported physical cards.');

for(const deck of PHOTO_SIX_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported)throw Error('6枚の画像に未対応カードがあります：'+deck.name);console.log('Checked all six screenshots:106 names /240 physical copies.');

for(const deck of PHOTO_FIFTEEN_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported)throw Error('15枚の画像に未対応カードがあります：'+deck.name);console.log('Checked all fifteen screenshots:159 names /600 physical copies.');

for(const deck of PHOTO_REVISED_TWO)if(validateDeck(deck).length||registry.coverage(deck).unsupported)throw Error('追加の2枚の画像に未対応カードがあります：'+deck.name);console.log('Checked both revised screenshots:80 supported copies.');
for(const d of PHOTO_REVISED_THREE)if(validateDeck(d).length||registry.coverage(d).unsupported)throw Error('改訂3画像の40枚構成を確認してください：'+d.name);console.log('Checked three revised screenshots:53 supported identities and120 physical copies.');

for(const d of PHOTO_OCTOBER_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('今回の画像の40枚が未対応です：'+d.name);console.log('Checked both October screenshots: 37 identities and 80 supported copies.');

const photoTruth=JSON.parse(await readFile(new URL('./fixtures/photo-october28-slots.json',import.meta.url),'utf8'));for(const[d,i]of PHOTO_OCTOBER_28_DECKS.map((d,i)=>[d,i])){const grouped=new Map();for(const id of photoTruth.slots[i])grouped.set(id,(grouped.get(id)||0)+1);if(validateDeck(d).length||registry.coverage(d).unsupported||photoTruth.slots[i].length!==40||JSON.stringify([...grouped])!==JSON.stringify(d.cards.map(r=>[r.id,r.count])))throw Error('10月28日の画像の40枚を確認してください：'+d.name);}console.log('Checked all three October28 screenshots: 52 list identities and 120 supported copies.');

for(const d of UTILITY106_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第106段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase106 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY107_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第107段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase107 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY108_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第108段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase108 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY109_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第109段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase109 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY110_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第110段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase110 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY111_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第111段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase111 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY112_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第112段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase112 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY113_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第113段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase113 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY114_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第114段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase114 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY115_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第115段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase115 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY116_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第116段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase116 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY117_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第117段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase117 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY118_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第118段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase118 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY119_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第119段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase119 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY120_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第120段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase120 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY121_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第121段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase121 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY122_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第122段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase122 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY123_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第123段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase123 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY124_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第124段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase124 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY125_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第125段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase125 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY126_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第126段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase126 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY127_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第127段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase127 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY128_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第128段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase128 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY129_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第129段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase129 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY130_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第130段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase130 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY131_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第131段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase131 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY132_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第132段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase132 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY133_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第133段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase133 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY134_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第134段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase134 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY135_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第135段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase135 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY136_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第136段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase136 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY137_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第137段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase137 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY138_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第138段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase138 effect-test decks: three new names in legal forty-card lists.');

for(const d of UTILITY139_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第139段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase139 effect-test decks: three new names in legal forty-card lists.');

for(const d of UTILITY140_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第140段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase140 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY141_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第141段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase141 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY142_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第142段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase142 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY143_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第143段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase143 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY144_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第144段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase144 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY145_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第145段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase145 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY146_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第146段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase146 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY147_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第147段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase147 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY148_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第148段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase148 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY149_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第149段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase149 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY150_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第150段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase150 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY151_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第151段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase151 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY152_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第152段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase152 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY153_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第153段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase153 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY154_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第154段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase154 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY155_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第155段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase155 effect-test decks: twelve new names in legal forty-card lists.');

for(const d of UTILITY156_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第156段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase156 effect-test decks: six new names in legal forty-card lists.');

for(const d of UTILITY157_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第157段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase157 effect-test decks: six new spells in legal forty-card lists.');

for(const d of UTILITY158_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第158段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase158 effect-test decks: six new spells in legal forty-card lists.');

for(const d of UTILITY159_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第159段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase159 effect-test decks: nineteen photograph cards in legal forty-card lists.');

for(const d of UTILITY160_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第160段階の検証用40枚を確認してください：'+d.name);console.log('Checked both phase160 effect-test decks: twenty photograph cards in legal forty-card lists.');

for(const d of UTILITY161_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第161段階の指定カード検証用40枚を確認してください：'+d.name);console.log('Checked both phase161 decks: all six requested cards plus Sasage targets.');

for(const d of UTILITY162_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第162段階の終炎の竜皇検証用40枚を確認してください：'+d.name);console.log('Checked both phase162 decks: Bolshack Hyper Dragon and its OVER-hyper donors.');

for(const d of UTILITY163_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第163段階の手札破壊・除去・侵略の検証用40枚を確認してください：'+d.name);console.log('Checked both phase163 decks: six utility cards with all seven faces supported.');

for(const d of UTILITY164_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第164段階の補充・シンパシー検証用40枚を確認してください：'+d.name);console.log('Checked both phase164 decks: six resource and sympathy cards in supported forty-card lists.');

for(const d of STANDARD165_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第165段階の共通能力検証用40枚を確認してください：'+d.name);console.log('Checked all twenty-five phase165 decks: 243 new names in legal forty-card lists.');

for(const d of STANDARD166_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第166段階の共通能力検証用40枚を確認してください：'+d.name);console.log('Checked all fifteen phase166 decks: 142 new names in legal forty-card lists.');

for(const d of PHOTO167_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('写真167の40枚を確認してください：'+d.name);console.log('Checked both photographed phase167 decks: all eighty slots supported.');

for(const d of STANDARD168_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第168段階の40枚を確認してください：'+d.name);console.log('Checked all three phase168 decks: seventeen new names supported.');

for(const d of STANDARD169_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第169段階の40枚を確認してください：'+d.name);console.log('Checked both phase169 decks: nineteen new names supported.');

for(const d of STANDARD170_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第170段階の40枚を確認してください：'+d.name);console.log('Checked all five phase170 decks: forty-seven new names supported.');

for(const d of STANDARD171_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第171段階の40枚を確認してください：'+d.name);console.log('Checked all four phase171 decks: thirty-three new names supported.');

for(const d of STANDARD172_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第172段階の40枚を確認してください：'+d.name);console.log('Checked all five phase172 decks: thirty-eight new names supported.');

for(const d of STANDARD173_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第173段階の40枚を確認してください：'+d.name);console.log('Checked all three phase173 decks: twenty-two new names supported.');

for(const d of STANDARD174_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第174段階の40枚を確認してください：'+d.name);console.log('Checked all three phase174 decks: nineteen new names supported.');

for(const d of STANDARD175_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第175段階の40枚を確認してください：'+d.name);console.log('Checked phase175 forty-card deck: five new names supported.');

for(const d of STANDARD176_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第176段階の40枚を確認してください：'+d.name);console.log('Checked phase176 forty-card deck: six new names supported.');

for(const d of STANDARD177_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第177段階の40枚を確認してください：'+d.name);console.log('Checked two phase177 forty-card decks: eleven new names supported.');

for(const d of STANDARD178_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第178段階の40枚を確認してください：'+d.name);console.log('Checked phase178 forty-card deck: nine new names supported.');

for(const d of STANDARD179_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第179段階の40枚を確認してください：'+d.name);console.log('Checked phase179 forty-card deck: five new names supported.');

for(const d of STANDARD180_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第180段階の40枚を確認してください：'+d.name);console.log('Checked two phase180 forty-card decks: fourteen new names supported.');

for(const d of STANDARD181_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第181段階の40枚を確認してください：'+d.name);console.log('Checked phase181 forty-card deck: eight new names supported.');

for(const d of STANDARD182_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第182段階の40枚を確認してください：'+d.name);console.log('Checked two phase182 forty-card decks: eleven new names supported.');

for(const d of STANDARD183_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第183段階の40枚を確認してください：'+d.name);console.log('Checked phase183 forty-card deck: nine new names supported.');

for(const d of STANDARD184_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第184段階の40枚を確認してください：'+d.name);console.log('Checked three phase184 forty-card decks: twenty-five new names supported.');

for(const d of STANDARD185_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第185段階の40枚を確認してください：'+d.name);console.log('Checked two phase185 forty-card decks: seventeen new names supported.');

for(const d of STANDARD186_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第186段階の40枚を確認してください：'+d.name);console.log('Checked two phase186 forty-card decks: eighteen new names supported.');

for(const d of STANDARD187_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第187段階の40枚を確認してください：'+d.name);console.log('Checked five phase187 forty-card decks: forty new names supported.');

for(const d of STANDARD188_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第188段階の40枚を確認してください：'+d.name);console.log('Checked two phase188 forty-card decks: eighteen new names supported.');

for(const d of STANDARD189_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第189段階の40枚を確認してください：'+d.name);console.log('Checked phase189 forty-card deck: five new names supported.');

for(const d of STANDARD190_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第190段階の40枚を確認してください：'+d.name);console.log('Checked three phase190 forty-card decks: twenty new names supported.');

for(const d of STANDARD191_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第191段階の40枚を確認してください：'+d.name);console.log('Checked phase191 forty-card deck: five new names supported.');

for(const d of STANDARD192_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第192段階の40枚を確認してください：'+d.name);console.log('Checked two phase192 forty-card decks: thirteen new names supported.');

for(const d of STANDARD193_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第193段階の40枚を確認してください：'+d.name);console.log('Checked phase193 forty-card deck: seven new names supported.');

for(const d of STANDARD194_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第194段階の40枚を確認してください：'+d.name);console.log('Checked phase194 forty-card deck: six new names supported.');

for(const d of STANDARD195_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第195段階の40枚を確認してください：'+d.name);console.log('Checked phase195 forty-card deck: nine new names supported.');

for(const d of STANDARD196_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第196段階の40枚を確認してください：'+d.name);console.log('Checked phase196 forty-card deck: nine new names supported.');

for(const d of STANDARD197_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第197段階の40枚を確認してください：'+d.name);console.log('Checked phase197 forty-card deck: ten new names supported.');

for(const d of STANDARD198_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第198段階の40枚を確認してください：'+d.name);console.log('Checked phase198 forty-card deck: twelve new names supported.');

for(const d of STANDARD199_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第199段階の40枚を確認してください：'+d.name);console.log('Checked phase199 forty-card deck: ten new names supported.');

for(const d of STANDARD200_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第200段階の40枚を確認してください：'+d.name);console.log('Checked phase200 forty-card deck: six new names supported.');

for(const d of STANDARD201_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第201段階の40枚を確認してください：'+d.name);console.log('Checked phase201 forty-card decks: fifteen new names supported.');
if(validateDeck(TABOO202_DECK).length||registry.coverage(TABOO202_DECK).unsupported||TABOO202_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第202段階の40枚を確認してください');console.log('Checked phase202 forty-card deck: 深淵の禁忌 アビスベル=ジャシン帝 supported.');
for(const d of STANDARD203_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第203段階の40枚を確認してください：'+d.name);console.log('Checked phase203 forty-card decks: thirteen count-based draw cards supported.');
for(const d of STANDARD204_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第204段階の40枚を確認してください：'+d.name);console.log('Checked phase204 forty-card decks: nineteen spell-watch and draw-discard creatures supported.');
for(const d of STANDARD205_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第205段階の40枚を確認してください：'+d.name);console.log('Checked phase205 forty-card decks: twenty-five continuous power creatures supported.');

for(const d of STANDARD206_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第206段階の40枚を確認してください：'+d.name);console.log('Checked phase206 forty-card decks: nineteen conditional block and attack creatures supported.');

for(const d of STANDARD207_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第207段階の40枚を確認してください：'+d.name);console.log('Checked phase207 forty-card decks: thirty-nine count-based power creatures supported.');

for(const d of STANDARD208_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第208段階の40枚を確認してください：'+d.name);console.log('Checked phase208 forty-card decks: twenty-five continuous ability-grant creatures supported.');

for(const d of STANDARD209_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第209段階の40枚を確認してください：'+d.name);
console.log('Checked phase209 forty-card decks: fifteen battle-power and battle-protection creatures supported.');

for(const d of STANDARD210_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第210段階の40枚を確認してください：'+d.name);
console.log('Checked phase210 forty-card decks: twenty mana-untap and tap-lock cards supported.');

for(const d of STANDARD211_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第211段階の40枚を確認してください："+d.name);console.log("Checked phase211 forty-card decks: seven filtered Sympathy cards supported.");

for(const d of STANDARD212_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第212段階の40枚を確認してください："+d.name);console.log("Checked phase212 forty-card decks: eleven counted-cost and sweep cards supported.");

if(validateDeck(MARS213_DECK).length||registry.coverage(MARS213_DECK).unsupported||MARS213_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第213段階の40枚を確認してください");console.log("Checked phase213 forty-card deck: 愛銀河マーズ・シンギュラリティ supported.");

if(validateDeck(STANDARD214_DECK).length||registry.coverage(STANDARD214_DECK).unsupported||STANDARD214_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第214段階の40枚を確認してください");console.log("Checked phase214 forty-card deck: five group-power cards supported.");

if(validateDeck(STANDARD215_DECK).length||registry.coverage(STANDARD215_DECK).unsupported||STANDARD215_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第215段階の40枚を確認してください");console.log("Checked phase215 forty-card deck: four filtered sweep cards supported.");

if(validateDeck(STANDARD216_DECK).length||registry.coverage(STANDARD216_DECK).unsupported||STANDARD216_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第216段階の40枚を確認してください");console.log("Checked phase216 forty-card deck: eight mana recovery and discard-draw creatures supported.");

if(validateDeck(STANDARD217_DECK).length||registry.coverage(STANDARD217_DECK).unsupported||STANDARD217_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第217段階の40枚を確認してください");console.log("Checked phase217 forty-card deck: six filtered grave-recovery creatures supported.");

if(validateDeck(STANDARD218_DECK).length||registry.coverage(STANDARD218_DECK).unsupported||STANDARD218_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第218段階の40枚を確認してください");console.log("Checked phase218 forty-card deck: six filtered group-tap cards supported.");

if(validateDeck(STANDARD219_DECK).length||registry.coverage(STANDARD219_DECK).unsupported||STANDARD219_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第219段階の40枚を確認してください");console.log("Checked phase219 forty-card deck: four group-untap creatures supported.");

if(validateDeck(STANDARD220_DECK).length||registry.coverage(STANDARD220_DECK).unsupported||STANDARD220_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第220段階の40枚を確認してください");console.log("Checked phase220 forty-card deck: six filtered mana-return cards supported.");

if(validateDeck(STANDARD221_DECK).length||registry.coverage(STANDARD221_DECK).unsupported||STANDARD221_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第221段階の40枚を確認してください");console.log("Checked phase221 forty-card deck: four battlefield-condition cards supported.");

if(validateDeck(STANDARD222_DECK).length||registry.coverage(STANDARD222_DECK).unsupported||STANDARD222_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第222段階の40枚を確認してください");console.log("Checked phase222 forty-card deck: seven spell-tax creatures supported.");

if(validateDeck(STANDARD223_DECK).length||registry.coverage(STANDARD223_DECK).unsupported||STANDARD223_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error("第223段階の40枚を確認してください");console.log("Checked phase223 forty-card deck: eight hand-inspection cards supported.");

if(validateDeck(STANDARD224_DECK).length||registry.coverage(STANDARD224_DECK).unsupported||STANDARD224_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第224段階の40枚を確認してください');console.log('Checked phase224 forty-card deck: seven compulsory-attack creatures supported.');

if(validateDeck(STANDARD225_DECK).length||registry.coverage(STANDARD225_DECK).unsupported||STANDARD225_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第225段階の40枚を確認してください');console.log('Checked phase225 forty-card deck: nine conditional attackers supported.');

if(validateDeck(STANDARD226_DECK).length||registry.coverage(STANDARD226_DECK).unsupported||STANDARD226_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第226段階の40枚を確認してください');console.log('Checked phase226 forty-card deck: eight stealth creatures and their evolution bases supported.');

if(validateDeck(STANDARD227_DECK).length||registry.coverage(STANDARD227_DECK).unsupported||STANDARD227_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第227段階の40枚を確認してください');console.log('Checked phase227 forty-card deck: five conditional attack and block protections supported.');

if(validateDeck(STANDARD228_DECK).length||registry.coverage(STANDARD228_DECK).unsupported||STANDARD228_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第228段階の40枚を確認してください');console.log('Checked phase228 forty-card deck: six typed recovery and attack-trigger cards supported.');

if(validateDeck(STANDARD229_DECK).length||registry.coverage(STANDARD229_DECK).unsupported||STANDARD229_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第229段階の40枚を確認してください');console.log('Checked phase229 forty-card deck: two color-filtered spell discard cards supported.');

if(validateDeck(STANDARD230_DECK).length||registry.coverage(STANDARD230_DECK).unsupported||STANDARD230_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第230段階の40枚を確認してください');console.log('Checked phase230 forty-card deck: mana summoning and two all-color mana creatures supported.');

if(validateDeck(STANDARD231_DECK).length||registry.coverage(STANDARD231_DECK).unsupported||STANDARD231_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第231段階の40枚を確認してください');console.log('Checked phase231 forty-card deck: six entry tap and bounce creatures supported.');

if(validateDeck(STANDARD232_DECK).length||registry.coverage(STANDARD232_DECK).unsupported||STANDARD232_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第232段階の40枚を確認してください');console.log('Checked phase232 forty-card deck: four return, non-dragon removal and blocker-bounce cards supported.');

if(validateDeck(STANDARD233_DECK).length||registry.coverage(STANDARD233_DECK).unsupported||STANDARD233_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第233段階の40枚を確認してください');console.log('Checked phase233 forty-card deck: eight entry and leave trigger creatures supported.');

if(validateDeck(STANDARD234_DECK).length||registry.coverage(STANDARD234_DECK).unsupported||STANDARD234_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第234段階の40枚を確認してください');console.log('Checked phase234 forty-card deck: entry and own-start draw creatures supported.');

if(validateDeck(STANDARD235_DECK).length||registry.coverage(STANDARD235_DECK).unsupported||STANDARD235_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第235段階の40枚を確認してください');console.log('Checked phase235 forty-card deck: selected tap/untap, block and own-end untap.');

if(validateDeck(STANDARD236_DECK).length||registry.coverage(STANDARD236_DECK).unsupported||STANDARD236_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第236段階の40枚を確認してください');console.log('Checked phase236 forty-card deck: eight grave-deployment cards supported.');

if(validateDeck(STANDARD237_DECK).length||registry.coverage(STANDARD237_DECK).unsupported||STANDARD237_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第237段階の40枚を確認してください');console.log('Checked phase237 forty-card deck: seven entry-and-attack creatures supported.');

if(validateDeck(STANDARD238_DECK).length||registry.coverage(STANDARD238_DECK).unsupported||STANDARD238_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第238段階の40枚を確認してください');console.log('Checked phase238 forty-card deck: nine shield-to-hand cards supported.');

if(validateDeck(STANDARD239_DECK).length||registry.coverage(STANDARD239_DECK).unsupported||STANDARD239_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第239段階の40枚を確認してください');console.log('Checked phase239 forty-card deck: nine self shield-to-grave cards supported.');

if(validateDeck(STANDARD240_DECK).length||registry.coverage(STANDARD240_DECK).unsupported||STANDARD240_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第240段階の40枚を確認してください');console.log('Checked phase240 forty-card deck: eleven effect-battle cards supported.');

if(validateDeck(STANDARD241_DECK).length||registry.coverage(STANDARD241_DECK).unsupported||STANDARD241_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第241段階の40枚を確認してください');console.log('Checked phase241 forty-card deck: six power boost and battle cards supported.');

if(validateDeck(STANDARD242_DECK).length||registry.coverage(STANDARD242_DECK).unsupported||STANDARD242_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第242段階の40枚を確認してください');console.log('Checked phase242 forty-card deck: eleven targeted power-reduction cards supported.');

if(validateDeck(STANDARD243_DECK).length||registry.coverage(STANDARD243_DECK).unsupported||STANDARD243_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第243段階の40枚を確認してください');console.log('Checked phase243 forty-card deck: five continuous power-reduction creatures supported.');

if(validateDeck(STANDARD244_DECK).length||registry.coverage(STANDARD244_DECK).unsupported||STANDARD244_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第244段階の40枚を確認してください');console.log('Checked phase244 forty-card deck: seven whole-hand discard creatures and seed supported.');

if(validateDeck(STANDARD245_DECK).length||registry.coverage(STANDARD245_DECK).unsupported||STANDARD245_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第245段階の40枚を確認してください');console.log('Checked phase245 forty-card deck: two optional attack and battle-win refills supported.');

if(validateDeck(STANDARD246_DECK).length||registry.coverage(STANDARD246_DECK).unsupported||STANDARD246_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第246段階の40枚を確認してください');console.log('Checked phase246 forty-card deck: seven low-hand GGG creatures supported.');

if(validateDeck(STANDARD247_DECK).length||registry.coverage(STANDARD247_DECK).unsupported||STANDARD247_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第247段階の40枚を確認してください');console.log('Checked phase247 forty-card deck: four hand-count power and attack conditions supported.');

if(validateDeck(STANDARD248_DECK).length||registry.coverage(STANDARD248_DECK).unsupported||STANDARD248_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第248段階の40枚を確認してください');console.log('Checked phase248 forty-card deck: five discard-gated entry effects supported.');

if(validateDeck(STANDARD249_DECK).length||registry.coverage(STANDARD249_DECK).unsupported||STANDARD249_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第249段階の40枚を確認してください');console.log('Checked phase249 forty-card deck: own-turn Abyss entry and discard-gated search supported.');

if(validateDeck(STANDARD250_DECK).length||registry.coverage(STANDARD250_DECK).unsupported||STANDARD250_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第250段階の40枚を確認してください');console.log('Checked phase250 forty-card deck: five filtered optional entry-draw watchers supported.');

if(validateDeck(STANDARD251_DECK).length||registry.coverage(STANDARD251_DECK).unsupported||STANDARD251_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第251段階の40枚を確認してください');console.log('Checked phase251 forty-card deck: eight conditional optional entry-draw watchers supported.');

if(validateDeck(STANDARD252_DECK).length||registry.coverage(STANDARD252_DECK).unsupported||STANDARD252_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第252段階の40枚を確認してください');console.log('Checked phase252 forty-card deck: six attack and battle-win draw watchers supported.');

if(validateDeck(STANDARD253_DECK).length||registry.coverage(STANDARD253_DECK).unsupported||STANDARD253_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第253段階の40枚を確認してください');console.log('Checked phase253 forty-card deck: six conditional attack watchers and blocker deployment supported.');

if(validateDeck(STANDARD254_DECK).length||registry.coverage(STANDARD254_DECK).unsupported||STANDARD254_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第254段階の40枚を確認してください');console.log('Checked phase254 forty-card deck: seven optional draw-discard and Omega cards supported.');

if(validateDeck(STANDARD255_DECK).length||registry.coverage(STANDARD255_DECK).unsupported||STANDARD255_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第255段階の40枚を確認してください');console.log('Checked phase255 forty-card deck: five top-library selection and distribution cards supported.');

if(validateDeck(STANDARD256_DECK).length||registry.coverage(STANDARD256_DECK).unsupported||STANDARD256_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第256段階の40枚を確認してください');console.log('Checked phase256 forty-card deck: eight color and race Strike Back cards supported.');

if(validateDeck(STANDARD257_DECK).length||registry.coverage(STANDARD257_DECK).unsupported||STANDARD257_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第257段階の40枚を確認してください');console.log('Checked phase257 forty-card deck: nine conditional Rainbow Bonus cards supported.');

if(validateDeck(STANDARD258_DECK).length||registry.coverage(STANDARD258_DECK).unsupported||STANDARD258_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第258段階の40枚を確認してください');console.log('Checked phase258 forty-card deck: ten Civil Count triggered and spell cards supported.');

if(validateDeck(STANDARD259_DECK).length||registry.coverage(STANDARD259_DECK).unsupported||STANDARD259_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第259段階の40枚を確認してください');console.log('Checked phase259 forty-card deck: six tap, end-step, battle and library-order cards supported.');

if(validateDeck(STANDARD260_DECK).length||registry.coverage(STANDARD260_DECK).unsupported||STANDARD260_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第260段階の40枚を確認してください');console.log('Checked phase260 forty-card deck: five continuous Civil Count and Rainbow Bonus self grants supported.');

if(validateDeck(STANDARD261_DECK).length||registry.coverage(STANDARD261_DECK).unsupported||STANDARD261_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第261段階の40枚を確認してください');console.log('Checked phase261 forty-card deck: conditional discounts, optional free spells and fixed hand refill supported.');

if(validateDeck(STANDARD262_DECK).length||registry.coverage(STANDARD262_DECK).unsupported||STANDARD262_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第262段階の40枚を確認してください');console.log('Checked phase262 forty-card deck: hand-count bounce, temporary freeze and water-element draw supported.');

if(validateDeck(STANDARD263_DECK).length||registry.coverage(STANDARD263_DECK).unsupported||STANDARD263_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第263段階の40枚を確認してください');console.log('Checked phase263 forty-card deck: race-specific continuous power boosts and optional Mechao draws supported.');

if(validateDeck(STANDARD264_DECK).length||registry.coverage(STANDARD264_DECK).unsupported||STANDARD264_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第264段階の40枚を確認してください');console.log('Checked phase264 forty-card deck: tamaseed-dependent grants, end untap and creature/seed removal supported.');

if(validateDeck(STANDARD265_DECK).length||registry.coverage(STANDARD265_DECK).unsupported||STANDARD265_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第265段階の40枚を確認してください');console.log('Checked phase265 forty-card deck: shield-count power, breakers and untapped attack permission supported.');

if(validateDeck(STANDARD266_DECK).length||registry.coverage(STANDARD266_DECK).unsupported||STANDARD266_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第266段階の40枚を確認してください');console.log('Checked phase266 forty-card deck: Revolution entry, attack, block and conditional shield addition supported.');

if(validateDeck(STANDARD267_DECK).length||registry.coverage(STANDARD267_DECK).unsupported||STANDARD267_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第267段階の40枚を確認してください');console.log('Checked phase267 forty-card deck: color and multicolor Mana Armament static grants supported.');

if(validateDeck(STANDARD268_DECK).length||registry.coverage(STANDARD268_DECK).unsupported||STANDARD268_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第268段階の40枚を確認してください');console.log('Checked phase268 forty-card deck: multiple Mana Armament grants, attack protection and self battles supported.');

if(validateDeck(STANDARD269_DECK).length||registry.coverage(STANDARD269_DECK).unsupported||STANDARD269_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第269段階の40枚を確認してください');console.log('Checked phase269 forty-card deck: Hyper creature presence grants and attack-end destruction supported.');

if(validateDeck(STANDARD270_DECK).length||registry.coverage(STANDARD270_DECK).unsupported||STANDARD270_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第270段階の40枚を確認してください');console.log('Checked phase270 forty-card deck: own creature civilization conditions and sequential extra effects supported.');

if(validateDeck(STANDARD271_DECK).length||registry.coverage(STANDARD271_DECK).unsupported||STANDARD271_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第271段階の40枚を確認してください');console.log('Checked phase271 forty-card deck: conditional race additions, battle safety, stats and end untap supported.');

if(validateDeck(STANDARD272_DECK).length||registry.coverage(STANDARD272_DECK).unsupported||STANDARD272_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第272段階の40枚を確認してください');console.log('Checked phase272 forty-card deck: Metamorph static grants, attack restriction override, death replacement and grave recovery supported.');

if(validateDeck(STANDARD273_DECK).length||registry.coverage(STANDARD273_DECK).unsupported||STANDARD273_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第273段階の40枚を確認してください');console.log('Checked phase273 forty-card deck: Star Evolution, grave summoning, grave-count grants and discounts supported.');

for(const d of STANDARD274_DECKS){if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第274段階の40枚を確認してください');}console.log('Checked phase274 forty-card decks: twenty Star Evolution cards supported.');

if(validateDeck(STANDARD275_DECK).length||registry.coverage(STANDARD275_DECK).unsupported||STANDARD275_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第275段階の40枚を確認してください');console.log('Checked phase275 forty-card deck: dual-color Star Evolution, grave deployment and conditional discount supported.');

if(validateDeck(STANDARD276_DECK).length||registry.coverage(STANDARD276_DECK).unsupported||STANDARD276_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第276段階の40枚を確認してください');console.log('Checked phase276 forty-card deck: Star Evolution shield additions and evolution target protection supported.');

if(validateDeck(STANDARD277_DECK).length||registry.coverage(STANDARD277_DECK).unsupported||STANDARD277_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第277段階の40枚を確認してください');console.log('Checked phase277 forty-card deck: grave movement, own-turn summon and attacking-spell restrictions supported.');

if(validateDeck(STANDARD278_DECK).length||registry.coverage(STANDARD278_DECK).unsupported||STANDARD278_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第278段階の40枚を確認してください');console.log('Checked phase278 forty-card deck: spell, death and battle-win shield breaking supported.');

if(validateDeck(STANDARD279_DECK).length||registry.coverage(STANDARD279_DECK).unsupported||STANDARD279_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第279段階の40枚を確認してください');console.log('Checked phase279 forty-card deck: first-spell taxes and discounts supported.');

if(validateDeck(STANDARD280_DECK).length||registry.coverage(STANDARD280_DECK).unsupported||STANDARD280_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第280段階の40枚を確認してください');console.log('Checked phase280 forty-card deck: spell-cast turn summon conditions supported.');

if(validateDeck(STANDARD281_DECK).length||registry.coverage(STANDARD281_DECK).unsupported||STANDARD281_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第281段階の40枚を確認してください');console.log('Checked phase281 forty-card deck: effect battles and blocking power supported.');

if(validateDeck(STANDARD282_DECK).length||registry.coverage(STANDARD282_DECK).unsupported||STANDARD282_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第282段階の40枚を確認してください');console.log('Checked phase282 forty-card deck: all-mana civilization conditional grants supported.');

if(validateDeck(STANDARD283_DECK).length||registry.coverage(STANDARD283_DECK).unsupported||STANDARD283_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第283段階の40枚を確認してください');console.log('Checked phase283 forty-card deck: conditional blockers, speed attackers and double breakers supported.');

if(validateDeck(STANDARD284_DECK).length||registry.coverage(STANDARD284_DECK).unsupported||STANDARD284_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第284段階の40枚を確認してください');console.log('Checked phase284 forty-card deck: summoned-only Radio Roses with optional draws and opponent discard supported.');

if(validateDeck(STANDARD285_DECK).length||registry.coverage(STANDARD285_DECK).unsupported||STANDARD285_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第285段階の40枚を確認してください');console.log('Checked phase285 forty-card deck: mana-dependent bounce, first-spell discount and tapped-mana power supported.');

if(validateDeck(STANDARD286_DECK).length||registry.coverage(STANDARD286_DECK).unsupported||STANDARD286_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第286段階の40枚を確認してください');console.log('Checked phase286 forty-card deck: crystal armament spell discount and blocker deployment supported.');

if(validateDeck(STANDARD287_DECK).length||registry.coverage(STANDARD287_DECK).unsupported||STANDARD287_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第287段階の40枚を確認してください');console.log('Checked phase287 forty-card deck: creature crystal armament stats, blockers and draw support.');

if(validateDeck(STANDARD288_DECK).length||registry.coverage(STANDARD288_DECK).unsupported||STANDARD288_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第288段階の40枚を確認してください');console.log('Checked phase288 forty-card deck: face-down mana ramp and replacement grave deployment supported.');

if(validateDeck(STANDARD289_DECK).length||registry.coverage(STANDARD289_DECK).unsupported||STANDARD289_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第289段階の40枚を確認してください');console.log('Checked phase289 forty-card deck: conditional player attacks supported.');

if(validateDeck(STANDARD290_DECK).length||registry.coverage(STANDARD290_DECK).unsupported||STANDARD290_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第290段階の40枚を確認してください');console.log('Checked phase290 forty-card deck: tribe and NEO summon discounts supported.');

if(validateDeck(STANDARD291_DECK).length||registry.coverage(STANDARD291_DECK).unsupported||STANDARD291_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第291段階の40枚を確認してください');console.log('Checked phase291 forty-card deck: self-or-cost-six entry abilities supported.');

if(validateDeck(STANDARD292_DECK).length||registry.coverage(STANDARD292_DECK).unsupported||STANDARD292_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第292段階の40枚を確認してください');console.log('Checked phase292 forty-card deck: low-hand haste, end-turn refill and GGG removal supported.');

if(validateDeck(STANDARD293_DECK).length||registry.coverage(STANDARD293_DECK).unsupported||STANDARD293_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第293段階の40枚を確認してください');console.log('Checked phase293 forty-card deck: race-flexible evolution bases supported.');

if(validateDeck(STANDARD294_DECK).length||registry.coverage(STANDARD294_DECK).unsupported||STANDARD294_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第294段階の40枚を確認してください');console.log('Checked phase294 forty-card deck: grave summons, shared permissions and optional mill-draw supported.');

if(validateDeck(STANDARD295_DECK).length||registry.coverage(STANDARD295_DECK).unsupported||STANDARD295_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第295段階の40枚を確認してください');console.log('Checked phase295 forty-card deck: tapped entry, start untap restriction and tamaseed/spell untaps supported.');

if(validateDeck(STANDARD296_DECK).length||registry.coverage(STANDARD296_DECK).unsupported||STANDARD296_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第296段階の40枚を確認してください');console.log('Checked phase296 forty-card deck: Mana Birth alternative mana-zone summons supported.');

if(validateDeck(STANDARD297_DECK).length||registry.coverage(STANDARD297_DECK).unsupported||STANDARD297_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第297段階の40枚を確認してください');console.log('Checked phase297 forty-card deck: continuous and temporary mana-zone summons and Suzuran end movement supported.');

if(validateDeck(STANDARD298_DECK).length||registry.coverage(STANDARD298_DECK).unsupported||STANDARD298_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第298段階の40枚を確認してください');console.log('Checked phase298 forty-card deck: hand-summon restriction and self mana transfers supported.');

if(validateDeck(STANDARD299_DECK).length||registry.coverage(STANDARD299_DECK).unsupported||STANDARD299_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第299段階の40枚を確認してください');console.log('Checked phase299 forty-card deck: untap-triggered draw, tap, shield return and end-step self bounce supported.');

if(validateDeck(STANDARD300_DECK).length||registry.coverage(STANDARD300_DECK).unsupported||STANDARD300_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第300段階の40枚を確認してください');console.log('Checked phase300 forty-card deck: mandatory tap and untap effects and end-step self bounce supported.');

if(validateDeck(STANDARD301_DECK).length||registry.coverage(STANDARD301_DECK).unsupported||STANDARD301_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第301段階の40枚を確認してください');console.log('Checked phase301 forty-card deck: tap-trigger removal, discard, shield addition and speed grants supported.');

if(validateDeck(STANDARD302_DECK).length||registry.coverage(STANDARD302_DECK).unsupported||STANDARD302_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第302段階の40枚を確認してください');console.log('Checked phase302 forty-card deck: entry and attack speed grants and JOE supported.');

if(validateDeck(STANDARD303_DECK).length||registry.coverage(STANDARD303_DECK).unsupported||STANDARD303_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第303段階の40枚を確認してください');console.log('Checked phase303 forty-card deck: tribal death draw watchers supported.');

if(validateDeck(STANDARD304_DECK).length||registry.coverage(STANDARD304_DECK).unsupported||STANDARD304_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第304段階の40枚を確認してください');console.log('Checked phase304 forty-card deck: death discard, name-conditioned draw and tap-lock supported.');

if(validateDeck(STANDARD305_DECK).length||registry.coverage(STANDARD305_DECK).unsupported||STANDARD305_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第305段階の40枚を確認してください');console.log('Checked phase305 forty-card deck: blocker, tapped slayer and death-trigger draw/removal supported.');

if(validateDeck(STANDARD306_DECK).length||registry.coverage(STANDARD306_DECK).unsupported||STANDARD306_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第306段階の40枚を確認してください');console.log('Checked phase306 forty-card deck: tribal death removal and optional draws supported.');

if(validateDeck(STANDARD307_DECK).length||registry.coverage(STANDARD307_DECK).unsupported||STANDARD307_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第307段階の40枚を確認してください');console.log('Checked phase307 forty-card deck: death break, element destruction and milling supported.');

if(validateDeck(STANDARD308_DECK).length||registry.coverage(STANDARD308_DECK).unsupported||STANDARD308_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第308段階の40枚を確認してください');console.log('Checked phase308 forty-card deck: modal death removal, ramp, discard and draw supported.');

if(validateDeck(STANDARD309_DECK).length||registry.coverage(STANDARD309_DECK).unsupported||STANDARD309_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第309段階の40枚を確認してください');console.log('Checked phase309 forty-card deck: tribal entry/death and paired entry/death milling supported.');

if(validateDeck(STANDARD310_DECK).length||registry.coverage(STANDARD310_DECK).unsupported||STANDARD310_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第310段階の40枚を確認してください');console.log('Checked phase310 forty-card deck: exact-name mana deployment and modal library search supported.');

if(validateDeck(STANDARD311_DECK).length||registry.coverage(STANDARD311_DECK).unsupported||STANDARD311_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第311段階の40枚を確認してください');console.log('Checked phase311 forty-card deck: race, cost and civilization filtered death-trigger hand deployment supported.');

if(validateDeck(STANDARD312_DECK).length||registry.coverage(STANDARD312_DECK).unsupported||STANDARD312_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第312段階の40枚を確認してください');console.log('Checked phase312 forty-card deck: shared tribal evolution, hand deployment and death draw supported.');

if(validateDeck(STANDARD313_DECK).length||registry.coverage(STANDARD313_DECK).unsupported||STANDARD313_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第313段階の40枚を確認してください');console.log('Checked phase313 forty-card deck: shared spell-trigger self power and breaker boosts supported.');

for(const deck of STANDARD314_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第314段階の40枚を確認してください');console.log('Checked phase314 forty-card decks: other-entry tap/untap, filtered draws and unlimited squad copies supported.');
if(validateDeck(STANDARD315_DECK).length||registry.coverage(STANDARD315_DECK).unsupported||STANDARD315_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第315段階の40枚を確認してください');console.log('Checked phase315 forty-card deck: existing entry power, battle-win boost and unrestricted copies reused; current bans preserved.');
if(validateDeck(STANDARD316_DECK).length||registry.coverage(STANDARD316_DECK).unsupported||STANDARD316_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第316段階の40枚を確認してください');console.log('Checked phase316 forty-card deck: tribal entry draws, opposing-creature count draws, Abyss Rush and unrestricted copies supported.');
if(validateDeck(STANDARD317_DECK).length||registry.coverage(STANDARD317_DECK).unsupported||STANDARD317_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第317段階の40枚を確認してください');console.log('Checked phase317 forty-card deck: cost-filtered element removal, mandatory battle-win effects and other-entry self destruction supported.');
for(const deck of STANDARD318_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第318段階の40枚を確認してください');console.log('Checked phase318 forty-card decks: single Gachinko judges and conditional native effects supported.');

if(validateDeck(STANDARD319_DECK).length||registry.coverage(STANDARD319_DECK).unsupported||STANDARD319_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第319段階の40枚を確認してください');console.log('Checked phase319 forty-card deck: tribal cost reductions, entry draw/mill and static power/speed grants supported.');

if(validateDeck(REQUESTED320_DECK).length||registry.coverage(REQUESTED320_DECK).unsupported||REQUESTED320_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第320段階の40枚を確認してください');console.log('Checked phase320 requested cards: Golgy Next DDD and Jave both faces supported.');

if(validateDeck(REQUESTED321_DECK).length||registry.coverage(REQUESTED321_DECK).unsupported||REQUESTED321_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第321段階の40枚を確認してください');console.log('Checked phase321 requested cards: Magibomber, costless-entry battles and conditional infinite power supported.');

for(const deck of STANDARD322_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第322段階の40枚を確認してください');console.log('Checked phase322 forties: shared Magibomber grammar, Star evolution and tap/untap keywords supported.');

for(const deck of STANDARD323_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第323段階の40枚を確認してください');console.log('Checked phase323 forties: top-one selection, entry watchers and conditional attacks supported.');

for(const deck of STANDARD324_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第324段階の40枚を確認してください');console.log('Checked phase324 forties: parameterized face-down mana acceleration and both shield keywords supported.');

for(const deck of STANDARD325_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第325段階の40枚を確認してください');console.log('Checked phase325 forties: shared tribal/color auras, granted power and breakers supported.');

for(const deck of STANDARD326_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第326段階の40枚を確認してください');console.log('Checked phase326 forties: automatic filtered recovery from grave and mana, evolution and two-sided power aura supported.');

for(const deck of STANDARD327_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第327段階の40枚を確認してください');console.log('Checked phase327 forties: same-face race/color conjunctions, name and D2 field searches supported.');

for(const deck of STANDARD328_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第328段階の40枚を確認してください');console.log('Checked phase328 forties: own entry, other entry and own-turn entry effects supported.');

for(const deck of STANDARD329_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第329段階の40枚を確認してください');console.log('Checked phase329 forties: conditional creature-count draws, sympathy, blockers and optional deployments supported.');

for(const deck of STANDARD330_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第330段階の40枚を確認してください');console.log('Checked phase330 forties: tribal power counts, conditional breakers, evolution and guardman supported.');

for(const deck of STANDARD331_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第331段階の40枚を確認してください');console.log('Checked phase331 forties: name and tribe power auras, blockers and race additions supported.');

for(const deck of STANDARD332_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第332段階の40枚を確認してください');console.log('Checked phase332 forties: own civilization, tribe and evolution conditions, power and attack power supported.');

for(const deck of STANDARD333_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第333段階の40枚を確認してください');console.log('Checked phase333 forties: negative counted power, shield groups and physical shield cards supported.');

for(const deck of STANDARD334_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第334段階の40枚を確認してください');console.log('Checked phase334 forties: own and opposing zone thresholds, shield comparison, other tribes and both-side evolutions supported.');

for(const deck of STANDARD335_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第335段階の40枚を確認してください');console.log('Checked phase335 forties: targeted temporary power and single or multiple unblockable grants supported.');

for(const deck of STANDARD336_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第336段階の40枚を確認してください');console.log('Checked phase336 forties: temporary speed, powered breaker, slayer, untapped attack and target protection grants supported.');

for(const deck of STANDARD337_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第337段階の40枚を確認してください');console.log('Checked phase337 forties: temporary power attackers and public ally conditions for attack power, breakers and untapped attacks supported.');

if(validateDeck(REQUESTED338_DECK).length||registry.coverage(REQUESTED338_DECK).unsupported||REQUESTED338_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第338段階の40枚を確認してください');console.log('Checked phase338 requested Noradi: Abyss Rush, entry and opponent-choice discard, ordered grave return and Mekraid8 or optional mill supported.');

if(validateDeck(STANDARD339_DECK).length||registry.coverage(STANDARD339_DECK).unsupported||STANDARD339_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第339段階の40枚を確認してください');console.log('Checked phase339 forty: filtered grave and mana deployment supported.');

if(validateDeck(STANDARD340_DECK).length||registry.coverage(STANDARD340_DECK).unsupported||STANDARD340_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第340段階の40枚を確認してください');console.log('Checked phase340 forty: cost, colorless, colored and power filtered removal supported.');

if(validateDeck(STANDARD341_DECK).length||registry.coverage(STANDARD341_DECK).unsupported||STANDARD341_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第341段階の40枚を確認してください');console.log('Checked phase341 forty: continuous race additions and live ally-count conditions supported.');

if(validateDeck(STANDARD342_DECK).length||registry.coverage(STANDARD342_DECK).unsupported||STANDARD342_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第342段階の40枚を確認してください');console.log('Checked phase342 forty: shared top-deck inspection, ordering and zone selection supported.');

if(validateDeck(STANDARD343_DECK).length||registry.coverage(STANDARD343_DECK).unsupported||STANDARD343_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第343段階の40枚を確認してください');console.log('Checked phase343 forty: filtered mana and grave recovery, including battle-win triggers supported.');

if(validateDeck(STANDARD344_DECK).length||registry.coverage(STANDARD344_DECK).unsupported||STANDARD344_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第344段階の40枚を確認してください');console.log('Checked phase344 forty: filtered hand deployment for creatures and D2 fields supported.');

if(validateDeck(STANDARD345_DECK).length||registry.coverage(STANDARD345_DECK).unsupported||STANDARD345_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第345段階の40枚を確認してください');console.log('Checked phase345 forty: draw, blind self-discard and evolution-conditional hand exchange supported.');

if(validateDeck(STANDARD346_DECK).length||registry.coverage(STANDARD346_DECK).unsupported||STANDARD346_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第346段階の40枚を確認してください');console.log('Checked phase346 forty: conditional untap, Hunter-win ramp and opposing mana removal supported.');

if(validateDeck(STANDARD347_DECK).length||registry.coverage(STANDARD347_DECK).unsupported||STANDARD347_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第347段階の40枚を確認してください');console.log('Checked phase347 forty: creature-entry and evolution-attack untap watches supported.');

if(validateDeck(STANDARD348_DECK).length||registry.coverage(STANDARD348_DECK).unsupported||STANDARD348_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第348段階の40枚を確認してください');console.log('Checked phase348 forty: eight ready cards supported with existing shared effects.');

if(validateDeck(STANDARD349_DECK).length||registry.coverage(STANDARD349_DECK).unsupported||STANDARD349_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第349段階の40枚を確認してください');console.log('Checked phase349 forty: additive tribe and civilization summon discounts supported.');

if(validateDeck(STANDARD350_DECK).length||registry.coverage(STANDARD350_DECK).unsupported||STANDARD350_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第350段階の40枚を確認してください');console.log('Checked phase350 forty: shared tribe summon reductions and blocker restrictions supported.');

if(validateDeck(STANDARD351_DECK).length||registry.coverage(STANDARD351_DECK).unsupported||STANDARD351_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第351段階の40枚を確認してください');console.log('Checked phase351 forty: multicolor, tribe and name-filtered continuous grants supported.');

if(validateDeck(STANDARD352_DECK).length||registry.coverage(STANDARD352_DECK).unsupported||STANDARD352_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第352段階の40枚を確認してください');console.log('Checked phase352 forty: tribal and first-attack removal watches supported.');

if(validateDeck(STANDARD353_DECK).length||registry.coverage(STANDARD353_DECK).unsupported||STANDARD353_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第353段階の40枚を確認してください');console.log('Checked phase353 forty: existing multicolor slayer and speed grants supported.');

if(validateDeck(STANDARD354_DECK).length||registry.coverage(STANDARD354_DECK).unsupported||STANDARD354_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第354段階の40枚を確認してください');console.log('Checked phase354 forty: ally identity and count conditional self grants supported.');

if(validateDeck(STANDARD355_DECK).length||registry.coverage(STANDARD355_DECK).unsupported||STANDARD355_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第355段階の40枚を確認してください');console.log('Checked phase355 forty: filtered allied entry effects and Command Dragon discounts supported.');

if(validateDeck(STANDARD364_DECK).length||registry.coverage(STANDARD364_DECK).unsupported||STANDARD364_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第364段階の40枚を確認してください');console.log('Checked phase364 forty: temporary group grants supported.');
if(validateDeck(STANDARD363_DECK).length||registry.coverage(STANDARD363_DECK).unsupported||STANDARD363_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第363段階の40枚を確認してください');console.log('Checked phase363 forty: modal removal and dual-civilization entry watch supported.');
if(validateDeck(STANDARD362_DECK).length||registry.coverage(STANDARD362_DECK).unsupported||STANDARD362_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第362段階の40枚を確認してください');console.log('Checked phase362 forty: shields and sorted library inspection supported.');
if(validateDeck(STANDARD361_DECK).length||registry.coverage(STANDARD361_DECK).unsupported||STANDARD361_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第361段階の40枚を確認してください');console.log('Checked phase361 forty: race and civilization based library selection supported.');
if(validateDeck(STANDARD360_DECK).length||registry.coverage(STANDARD360_DECK).unsupported||STANDARD360_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第360段階の40枚を確認してください');console.log('Checked phase360 forty: library ordering, milling and block-time search supported.');
if(validateDeck(STANDARD359_DECK).length||registry.coverage(STANDARD359_DECK).unsupported||STANDARD359_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第359段階の40枚を確認してください');console.log('Checked phase359 forty: optional public searches and mana creature recovery supported.');
if(validateDeck(STANDARD358_DECK).length||registry.coverage(STANDARD358_DECK).unsupported||STANDARD358_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第358段階の40枚を確認してください');console.log('Checked phase358 forty: continuous grants and multiple grave deployment supported.');
if(validateDeck(STANDARD357_DECK).length||registry.coverage(STANDARD357_DECK).unsupported||STANDARD357_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第357段階の40枚を確認してください');console.log('Checked phase357 forty: library allocation and mana recovery supported.');
if(validateDeck(STANDARD356_DECK).length||registry.coverage(STANDARD356_DECK).unsupported||STANDARD356_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第356段階の40枚を確認してください');console.log('Checked phase356 forty: ramp followed by mandatory mana return supported.');

if(validateDeck(STANDARD365_DECK).length||registry.coverage(STANDARD365_DECK).unsupported||STANDARD365_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第365段階の40枚を確認してください');console.log('Checked phase365 forty: filtered temporary group grants supported.');

if(validateDeck(STANDARD366_DECK).length||registry.coverage(STANDARD366_DECK).unsupported||STANDARD366_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第366段階の40枚を確認してください');console.log('Checked phase366 forty: tribe and cost filtered library choices supported.');

if(validateDeck(STANDARD367_DECK).length||registry.coverage(STANDARD367_DECK).unsupported||STANDARD367_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第367段階の40枚を確認してください');console.log('Checked phase367 forty: ordered mana return and conditional combat support.');

if(validateDeck(STANDARD368_DECK).length||registry.coverage(STANDARD368_DECK).unsupported||STANDARD368_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第368段階の40枚を確認してください');console.log('Checked phase368 forty: ordered hand operations and shield comparisons supported.');

if(validateDeck(STANDARD369_DECK).length||registry.coverage(STANDARD369_DECK).unsupported||STANDARD369_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第369段階の40枚を確認してください');console.log('Checked phase369 forty: filtered and global summon reductions supported.');

if(validateDeck(STANDARD370_DECK).length||registry.coverage(STANDARD370_DECK).unsupported||STANDARD370_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第370段階の40枚を確認してください');console.log('Checked phase370 forty: creature-count and hand-count summon discounts.');

if(validateDeck(STANDARD371_DECK).length||registry.coverage(STANDARD371_DECK).unsupported||STANDARD371_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第371段階の40枚を確認してください');console.log('Checked phase371 forty: conditional discard and entry/leave discard supported.');

if(validateDeck(STANDARD372_DECK).length||registry.coverage(STANDARD372_DECK).unsupported||STANDARD372_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第372段階の40枚を確認してください');console.log('Checked phase372 forty: mana-armed revival, recovery and haste supported.');

if(validateDeck(STANDARD373_DECK).length||registry.coverage(STANDARD373_DECK).unsupported||STANDARD373_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第373段階の40枚を確認してください');console.log('Checked phase373 forty: temporary power, breakers and conditional self-destruction supported.');

if(validateDeck(STANDARD374_DECK).length||registry.coverage(STANDARD374_DECK).unsupported||STANDARD374_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第374段階の40枚を確認してください');console.log('Checked phase374 forty: entry/leave draw, conditional mill/draw and element bounce supported.');

if(validateDeck(STANDARD375_DECK).length||registry.coverage(STANDARD375_DECK).unsupported||STANDARD375_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第375段階の40枚を確認してください');console.log('Checked phase375 forty: tap/draw, limited blocker destruction and combined shield condition supported.');

if(validateDeck(STANDARD376_DECK).length||registry.coverage(STANDARD376_DECK).unsupported||STANDARD376_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第376段階の40枚を確認してください');console.log('Checked phase376 forty: Command Dragon discounts and own-start recovery/draw supported.');

if(validateDeck(STANDARD377_DECK).length||registry.coverage(STANDARD377_DECK).unsupported||STANDARD377_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第377段階の40枚を確認してください');console.log('Checked phase377 forty: civilization-gated attack draws and ordered mutual destruction supported.');

if(validateDeck(STANDARD378_DECK).length||registry.coverage(STANDARD378_DECK).unsupported||STANDARD378_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第378段階の40枚を確認してください');console.log('Checked phase378 forty: cost-based attack protection and Cyber-category entry draws supported.');

if(validateDeck(STANDARD379_DECK).length||registry.coverage(STANDARD379_DECK).unsupported||STANDARD379_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第379段階の40枚を確認してください');console.log('Checked phase379 forty: Oni Time, entry power decrease, tap/untap and cost-based attack protection supported.');

if(validateDeck(STANDARD380_DECK).length||registry.coverage(STANDARD380_DECK).unsupported||STANDARD380_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第380段階の40枚を確認してください');console.log('Checked phase380 forty: optional shield removal of another creature and cost-one sweep supported.');

if(validateDeck(STANDARD381_DECK).length||registry.coverage(STANDARD381_DECK).unsupported||STANDARD381_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第381段階の40枚を確認してください');console.log('Checked phase381 forty: optional cost-two mana deployment and own-end tap/untap supported.');

if(validateDeck(STANDARD382_DECK).length||registry.coverage(STANDARD382_DECK).unsupported||STANDARD382_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第382段階の40枚を確認してください');console.log('Checked phase382 forty: multicolor entry discard, Great Mecha discounts and mandatory own mana loss supported.');

if(validateDeck(STANDARD383_DECK).length||registry.coverage(STANDARD383_DECK).unsupported||STANDARD383_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第383段階の40枚を確認してください');console.log('Checked phase383 forty: shield-conditional attack discard and fire-Dragon entry blocker removal supported.');

if(validateDeck(STANDARD384_DECK).length||registry.coverage(STANDARD384_DECK).unsupported||STANDARD384_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第384段階の40枚を確認してください');console.log('Checked phase384 forty: colored evolution discounts, tapped grave-to-mana recovery and opposing mana removal supported.');

if(validateDeck(STANDARD385_DECK).length||registry.coverage(STANDARD385_DECK).unsupported||STANDARD385_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第385段階の40枚を確認してください');console.log('Checked phase385 forty: mandatory attacks, shield-conditioned draw and own non-dark death sacrifice supported.');

if(validateDeck(STANDARD386_DECK).length||registry.coverage(STANDARD386_DECK).unsupported||STANDARD386_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第386段階の40枚を確認してください');console.log('Checked phase386 forty: own-mana loss on destruction and opposing-mana removal on attack supported.');

if(validateDeck(STANDARD387_DECK).length||registry.coverage(STANDARD387_DECK).unsupported||STANDARD387_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第387段階の40枚を確認してください');console.log('Checked phase387 forty: optional opposing shield removal and mana Dis-tas deployment with S-trigger and EX-Life supported.');

if(validateDeck(STANDARD388_DECK).length||registry.coverage(STANDARD388_DECK).unsupported||STANDARD388_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第388段階の40枚を確認してください');console.log('Checked phase388 forty: three-card allocation, entry/leave tap and entry/attack freeze supported.');

if(validateDeck(STANDARD389_DECK).length||registry.coverage(STANDARD389_DECK).unsupported||STANDARD389_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第389段階の40枚を確認してください');console.log('Checked phase389 forty: hand-conditioned power, tapped-creature end draw and Oni-time power reduction supported.');

if(validateDeck(STANDARD390_DECK).length||registry.coverage(STANDARD390_DECK).unsupported||STANDARD390_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第390段階の40枚を確認してください');console.log('Checked phase390 forty: Command-Dragon discount, own Dragon destruction-to-hand replacement and Oni-time attack eligibility supported.');

if(validateDeck(STANDARD391_DECK).length||registry.coverage(STANDARD391_DECK).unsupported||STANDARD391_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第391段階の40枚を確認してください');console.log('Checked phase391 forty: lone-creature attack boost and Unknown-entry optional mana-to-shield support.');

if(validateDeck(STANDARD392_DECK).length||registry.coverage(STANDARD392_DECK).unsupported||STANDARD392_DECK.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('第392段階の40枚を確認してください');console.log('Checked phase392 forty: Oni-time attacks, own-start shield recovery, slayer and entry/leave shield movement supported.');

for(const d of REQUESTED393_DECKS)if(validateDeck(d).length||registry.coverage(d).unsupported||d.cards.reduce((n,x)=>n+x.count,0)!==40)throw Error('指定22枚の検証デッキが不正');console.log('Checked requested393: all 22 requested types in supported legal forty-card fixtures.');

if(validateDeck(REQUESTED394_DECK).length||registry.coverage(REQUESTED394_DECK).unsupported||REQUESTED394_DECK.cards.reduce((n,x)=>n+x.count,0)!==40)throw Error('指定2枚の検証デッキが不正');console.log('Checked requested394 forty: Baigya EX-Life triggers and Jao simultaneous three-zone removal supported.');

await import('./check-online-compatibility.mjs');
await import('./check-physical-print-metadata2481.mjs');

if(validateDeck(REQUESTED395_DECK).length||registry.coverage(REQUESTED395_DECK).unsupported||REQUESTED395_DECK.cards.reduce((n,x)=>n+x.count,0)!==40)throw Error('ユニバース・ラピアの検証デッキが不正');console.log('Checked requested395 forty: continuous Phoenix races, evolution, meteor burn, deck, grave and mana interactions.');

for(const deck of STANDARD396_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('G・ゼロの検証デッキが不正');console.log('Checked standard396 three legal forties: G-Zero conditions, normal payment, zones and evolution.');

for(const deck of STANDARD397_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('シンカパワーの検証デッキが不正');console.log('Checked standard397 two legal forties: Shinka triggers, evolution, under-card attachments and temporary grants.');

for(const deck of STANDARD398_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('ヨビニオンとシノビの検証デッキが不正');console.log('Checked standard398 three legal forties: summoned-only Yobinion, spell deployment and Ninja Strike timing.');

for(const deck of STANDARD399_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error("Jチェンジとアバレチェーンの検証デッキが不正");console.log("Checked standard399 three legal forties: J-change and first-attack Abare Chain.");

for(const deck of STANDARD400_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error("ウェーブストライカーの検証デッキが不正");console.log("Checked standard400 three legal forties: Wave Striker threshold, conditional entry effects and continuous grants.");

for(const deck of STANDARD401_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error("シールド・セイバーの検証デッキが不正");console.log("Checked standard401 three legal forties: Shield Saver reservations, replacement payment and trigger priority.");

for(const deck of STANDARD402_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error("キリフダッシュとフシギバースの検証デッキが不正");console.log("Checked standard402 four legal forties: Kirifuda timing, colored alternate costs and Fushigibirth origin locks.");

if(validateDeck(REQUESTED403_DECK).length||registry.coverage(REQUESTED403_DECK).unsupported||REQUESTED403_DECK.cards.reduce((n,x)=>n+x.count,0)!==40)throw Error('ブルームとオ:ドユニワの検証デッキが不正');console.log('Checked requested403 forty: opponent-turn non-summon entry, twinpact mana sequence and Mega Last Burst.');

for(const deck of STANDARD404_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('超魂Xの検証デッキが不正');console.log('Checked standard404 three legal forties: marked Soul X grants, nested bases, independent attack/end triggers.');

for(const deck of STANDARD405_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('光臨の検証デッキが不正');console.log('Checked standard405 three legal forties: tapped own-turn Kourin, search and shuffle, mana/grave movement and evolution.');

for(const deck of STANDARD406_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('サバイバーの検証デッキが不正');console.log('Checked standard406 three legal forties: live marked Survivor grants, independent triggers and stacked Slayers.');

for(const deck of STANDARD407_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('任意の自壊の検証デッキが不正');console.log('Checked standard407 two legal forties: optional self destruction, conditional effects, modal choice and source identity.');

for(const deck of STANDARD408_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('アバレチェーン連携の検証デッキが不正');console.log('Checked standard408 legal forty: first attacker, delayed untap, effect battle, spell fallback and current blocking power.');

for(const deck of STANDARD409_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('アバレチェーン展開と防御の検証デッキが不正');console.log('Checked standard409 legal forty: persistent effects, strict total mana costs, original attacker identity and private shield/mana split.');

for(const deck of STANDARD410_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('登場時の選択と振り分けの検証デッキが不正');console.log('Checked standard410 two legal forties: private look allocation, typed grave recovery, entry fights and attack/block freeze.');

for(const deck of STANDARD411_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('条件付きランプの検証デッキが不正');console.log('Checked standard411 two legal forties: first ramped card, conditional follow-ups, twinpact costs, mana counts and reciprocal movement.');

for(const deck of STANDARD412_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('マナ武装と攻撃時能力の検証デッキが不正');console.log('Checked standard412 three legal forties: Mana Armament thresholds, group effects, excluded names, delayed return, battle and hand spells.');

for(const deck of STANDARD413_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('味方破壊と盤面比較の検証デッキが不正');console.log('Checked standard413 three legal forties: optional allied destruction, conditional payoff, creature-count comparison and scaled tap.');

for(const deck of STANDARD414_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('山札探索とシールド・プラスの検証デッキが不正');console.log('Checked standard414 two legal forties: typed private/public look, shield allocation, independent Shield Plus triggers and latest Pipippi text.');

for(const deck of STANDARD415_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('ムゲンクライムの検証デッキが不正');console.log('Checked standard415 three legal forties: Crime1-4 payments, committed tap triggers, private typed mill and native battle/entry effects.');

for(const deck of STANDARD421_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('鬼タイムと登場の連携の検証デッキが不正');console.log('Checked standard421 two legal forties: live Oni Time grants and own-entry / cost-seven entry abilities.');
for(const deck of STANDARD420_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('サイクロンの検証デッキが不正');console.log('Checked standard420 two legal forties: previous own card use, Cyclone self-return and small spell effects.');
for(const deck of STANDARD419_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('連携する秘伝の検証デッキが不正');console.log('Checked standard419 two legal forties: named attacks, race-specific fights, typed deployment and mutually referring cards.');
for(const deck of STANDARD418_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('攻撃時の秘伝の検証デッキが不正');console.log('Checked standard418 two legal forties: race, civilization and active Hyper Mode Attack Chance.');
for(const deck of STANDARD417_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('極秘伝の検証デッキが不正');console.log('Checked standard417 legal forty: colored-power Attack Chance and modern Recycle.');
for(const deck of STANDARD416_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('呪文の再利用の検証デッキが不正');console.log('Checked standard416 two legal forties: Recycle payments, printed spell costs, self-replacement priority and judge-win finish zones.');

for(const deck of STANDARD422_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('ホーリー・フィールドの検証デッキが不正');console.log('Checked standard422 two legal forties: Holy Field continuous grants and triggered abilities.');

for(const deck of STANDARD423_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('オリジンのマナ活用の検証デッキが不正');console.log('Checked standard423 two legal forties: summon-scoped Origin mana values and exact payments.');

for(const deck of STANDARD424_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('公開したカードの振り分けの検証デッキが不正');console.log('Checked standard424 two legal forties: all-or-none recovery, optional Hunter recovery and separate color assignments.');

for(const deck of STANDARD425_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('初期カードの除去と移動の検証デッキが不正');console.log('Checked standard425 two legal forties: legacy destruction wording and grave-move replacements.');

for(const deck of STANDARD426_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('マナの水晶化の検証デッキが不正');console.log('Checked standard426 two legal forties: in-place mana crystallization and typed preceding effects.');

for(const deck of STANDARD427_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('水晶化と種族軽減の検証デッキが不正');console.log('Checked standard427 two legal forties: either-side removal, union race discounts and standalone Charger.');

for(const deck of STANDARD428_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('登場時パワー低下の検証デッキが不正');console.log('Checked standard428 two legal forties: temporary power loss, S Trigger, speed attacker and NEO evolution with Slayer.');

for(const deck of STANDARD429_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('公開サーチとタップマナの検証デッキが不正');console.log('Checked standard429 two legal forties: public filtered recovery, optional evolution search and tapped mana remainder.');

for(const deck of STANDARD430_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('攻撃への相互破壊の検証デッキが不正');console.log('Checked standard430 two legal forties: opponent attack mutual destruction, S Trigger and Fushigibirth.');

for(const deck of STANDARD431_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('攻撃先指定の検証デッキが不正');console.log('Checked standard431 two legal forties: compulsory legal targets, tapped entry, Slayer, S Trigger and EX Life.');

for(const deck of STANDARD432_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('任意のタップ登場の検証デッキが不正');console.log('Checked standard432 two legal forties: entry-state choices, physical holding, S Trigger, Kirifuda Dash and attack targets.');

for(const deck of STANDARD433_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('タマシード条件のS・トリガー検証デッキが不正');console.log('Checked standard433 two legal forties: tamaseed-conditioned shield triggers, Star evolution and counter effects.');
for(const deck of STANDARD434_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('水晶ソウル検証デッキが不正');console.log('Checked standard434 two legal forties: Crystal Soul summon payments, conditional mana values and shield counter effects.');
for(const deck of STANDARD435_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('メタモーフ検証デッキが不正');console.log('Checked standard435 two legal forties: Metamorph entry timing, flexible evolution bases, attack recovery and attack protection.');
for(const deck of STANDARD436_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('アクセル検証デッキが不正');console.log('Checked standard436 two legal forties: Accel crossing conditions, live race and power grants, speed attacks and death snapshots.');
for(const deck of STANDARD437_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('スーパー・S・トリガー検証デッキが不正');console.log('Checked standard437 two legal forties: Super S Trigger spell execution, captured shield conditions and sequential counter effects.');

for(const deck of STANDARD438_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('超魂X検証デッキが不正');console.log('Checked standard438 two legal forties: Soul X spell protection, attack hand exchange and group power grants.');

for(const deck of STANDARD439_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('タップ能力検証デッキが不正');console.log('Checked standard439 two legal forties: activated tap abilities, summoning sickness and attack-step choices.');

for(const deck of STANDARD440_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('タップ能力の回収・支援検証デッキが不正');console.log('Checked standard440 two legal forties: tap mana and grave recovery, private ordering, group bounce and temporary grants.');

for(const deck of STANDARD441_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('タップ能力の除去・攻撃支援検証デッキが不正');console.log('Checked standard441 two legal forties: tap removal, blind discard, conditional ramp and temporary attack grants.');

for(const deck of STANDARD442_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('アクセル・侍流ジェネレート検証デッキが不正');console.log('Checked standard442 two legal forties: dynamic crossed-gear conditions, attack searches and Samurai Generation.');

for(const deck of STANDARD443_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('スリリング・スリー検証デッキが不正');console.log('Checked standard443 two legal forties: public Thrilling Three reveals, optional repeat effects and bottom ordering.');

for(const deck of STANDARD444_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('追加ブレイク検証デッキが不正');console.log('Checked standard444 two legal forties: dynamic Crew Breaker and optional additional breaks.');

for(const deck of STANDARD445_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('選択式シンカパワー検証デッキが不正');console.log('Checked standard445 two legal forties: modal Shinka Power, evolution and sequential zone effects.');

for(const deck of STANDARD446_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('進化後の強化検証デッキが不正');console.log('Checked standard446 two legal forties: host buffs, battle wins and optional or mandatory shield exchange.');

for(const deck of STANDARD447_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('被攻撃・被選択検証デッキが不正');console.log('Checked standard447 two legal forties: declared defenders, opponent selections and independent Shinka Power.');

for(const deck of STANDARD448_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('追加G・ゼロ検証デッキが不正');console.log('Checked standard448 two legal forties: per-turn G-Zero counts, live battlefield conditions and optional NEO evolution.');

for(const deck of STANDARD449_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('伝説の呪文検証デッキが不正');console.log('Checked standard449 two legal forties: mana entry reveal, optional untap and seven complete spells.');

for(const deck of STANDARD450_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('制限つきゾーン召喚検証デッキが不正');console.log('Checked standard450 two legal forties: once-per-provider origin summons, evolution, Sasage and grave-to-mana entry effects.');

for(const deck of STANDARD451_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('S・トリガー・プラス検証デッキが不正');console.log('Checked standard451 two legal forties: conditional trigger bonuses, printed spell order and independent creature entry effects.');

for(const deck of STANDARD452_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('連鎖検証デッキが不正');console.log('Checked standard452 two legal forties: optional lower-cost chain deployment, Holy Field and ordinary trigger entry.');

for(const deck of STANDARD453_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('ロスト・プリズム検証デッキが不正');console.log('Checked standard453 two legal forties: optional public top card, mandatory multicolor recovery and preserved top on a miss.');

for(const deck of STANDARD454_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('スペース・チャージ検証デッキが不正');console.log('Checked standard454 two legal forties: mana event colors, optional grouped Space Charge and printed effect order.');

for(const deck of STANDARD455_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('追加効果検証デッキが不正');console.log('Checked standard455 two legal forties: Space Charge buffs, live removal, shield breaks, lock duration and hand refill.');

for(const deck of STANDARD456_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid next reduction fixture');console.log('Checked standard456 two legal forties: next matching use discounts, payment choices and free-use consumption.');

for(const deck of STANDARD457_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional creature fixture');console.log('Checked standard457 two legal forties: live race and shield conditions, blockers, breakers and shield-count payment.');

for(const deck of STANDARD458_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid battle condition fixture');console.log('Checked standard458 two legal forties: post-battle destruction, opponent colors, attack targets and flexible evolution races.');

for(const deck of STANDARD459_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid each-player fixture');
console.log('Checked standard459 legal forties: each-player choices, simultaneous battle movement, self selection and discard attribution.');

for(const deck of STANDARD460_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid hand cycle fixture');console.log('Checked standard460 legal forties: discard counts, ordered hand resets, shared shuffle and saved continuations.');

for(const deck of STANDARD461_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid shared draw fixture');console.log('Checked standard461 legal forties: independent draw choices, discard ownership and active-player turn triggers.');

for(const deck of STANDARD462_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid hand reveal fixture');console.log('Checked standard462 legal forties: revealed hand colors, unique card counts and conditional follow-up effects.');
for(const deck of STANDARD463_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid first summon fixture');console.log('Checked standard463 legal forties: turn-wide summon history, color groups and optional first-summon payment.');
for(const deck of STANDARD464_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid optional once-per-turn summon fixture');console.log('Checked standard464 legal forties: individually selected once-per-turn summon reducers, saved payments and later-use preservation.');
for(const deck of STANDARD465_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid destruction protection fixture');console.log('Checked standard465 legal forties: live and lasting destruction prevention, zero-power immunity and battle-only safety.');
for(const deck of STANDARD466_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid battle safety fixture');console.log('Checked standard466 legal forties: opponent-power boundaries, source-owned battle effects and distinct element costs.');
for(const deck of STANDARD467_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid chosen destination fixture');console.log('Checked standard467 legal forties: ordered target and top-card destinations, blind choices and Knight spell triggers.');

for(const deck of STANDARD468_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid large card support fixture');console.log('Checked standard468 legal forties: printed-cost use reductions and independent entering creature effects.');

for(const deck of STANDARD469_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid evolution and revival fixture');console.log('Checked standard469 legal forties: alternative evolution bases, optional fixed-count grave deployment and tribal auras.');

for(const deck of STANDARD470_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid high-cost hand reveal fixture');console.log('Checked standard470 legal forties: distinct hand reveals, optional reduction amounts and saved mana payments.');

for(const deck of STANDARD471_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid Null Breaker fixture');console.log('Checked standard471 legal forties: zero shield breaks, selectable breaker abilities, direct attacks and G Strikes.');

for(const deck of STANDARD472_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid untap-discount fixture');console.log('Checked standard472 legal forties: untap discounts, owner deck destination, fixed hand cycles and opponent discard watchers.');

for(const deck of STANDARD473_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid spell-lock and defense fixture');console.log('Checked standard473 legal forties: spell locks and their exceptions, attack immunity, unblockable attacks and blocking power.');

for(const deck of STANDARD474_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid attack-end and turn-end fixture');console.log('Checked standard474 legal forties: attack-end destruction, both-player turn endings, optional untaps and self returns.');

for(const deck of STANDARD475_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid entry and summoning restriction fixture');console.log('Checked standard475 legal forties: entry-turn attack restrictions, non-evolution distinction, no-summon deployment and start untap rules.');

for(const deck of STANDARD476_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid death recovery fixture');console.log('Checked standard476 legal forties: exact self grave returns, all-creature recovery and cost/race/evolution filters.');

for(const deck of STANDARD477_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid attack target lure fixture');console.log('Checked standard477 legal forties: legal attack targets, tapped and shield conditions, tribal lures and attack deployment.');

for(const deck of STANDARD478_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid shield hand and defensive mana fixture');console.log('Checked standard478 legal forties: mandatory shield-to-hand without S Trigger, entry/attack/defense timing and opponent-chosen mana loss.');

for(const deck of STANDARD479_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid own turn ending fixture');console.log('Checked standard479 legal forties: solitary creature conditions, live tamaseed types and optional own-end untaps.');

for(const deck of STANDARD480_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid shared ability aura fixture');console.log('Checked standard480 legal forties: full civilization/race subjects, continuous grants, Magibomber, Kirifuda Dash and shield defense.');

for(const deck of STANDARD481_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional attack fixture');console.log('Checked standard481 legal forties: own evolution, different attacker history, ally civilization/race, tapped creature count and defensive keywords.');

for(const deck of STANDARD482_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid unblocked player attack fixture');console.log('Checked standard482 legal forties: before-break unblocked abilities, Freeze, search, bounce, mana loss and removal.');

for(const deck of STANDARD483_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid civilization attack permission fixture');console.log('Checked standard483 legal forties: civilization-specific untapped attacks, Light-only creature targets, normal attack restrictions and Fire evolution.');

for(const deck of STANDARD484_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid break return fixture');console.log('Checked standard484 legal forties: actual shield-break delayed returns, physical incarnation and blocked attack battle avoidance.');

for(const deck of STANDARD485_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid optional spell reduction fixture');console.log('Checked standard485 legal forties: optional continuous spell reductions, independent payment choices, spell tax and blockers.');

for(const deck of STANDARD486_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid tribal revolution fixture');console.log('Checked standard486 legal forties: tribal revolution change, current characteristics, exchanges and complete entry abilities.');

for(const deck of STANDARD487_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid civilization revolution fixture');console.log('Checked standard487 legal forties: civilization revolution change, Dragon requirements, cost boundaries and complete entry/death/leave abilities.');

for(const deck of STANDARD488_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid filtered-discard fixture');console.log('Checked standard488 legal forties: filtered creature discards, blocker removal, multicolor recovery, search and spell-cast fallback.');

for(const deck of STANDARD489_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid timed spell-lock fixture');console.log('Checked standard489 legal forties: spell restriction duration, cost caps, Angel Command G Zero and present regulations.');

for(const deck of STANDARD490_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid standard invasion fixture');console.log('Checked standard490 legal forties: hand invasion, current color/race/cost, normal and Star evolution, complete effects and restricted Black Psycho.');

for(const deck of STANDARD491_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid attack-end invasion fixture');console.log('Checked standard491 legal forties: attack-end draw/ramp/shield/removal, optional full discard, death return, invasion and shield-count protection.');

for(const deck of STANDARD492_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid tribal and grave invasion fixture');console.log('Checked standard492 legal forties: grave invasion, race alternatives, colorless Joker NEO invasion, Guardman and Command blockers.');

for(const deck of STANDARD493_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid creature super-trigger fixture');console.log('Checked standard493 legal forties: creature Super S Trigger, independent entry abilities, optional mana recovery, nature deployment, draws and removal.');

for(const deck of STANDARD494_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid free hand spell and super-trigger fixture');console.log('Checked standard494 legal forties: free hand spell execution, twin spell faces, creature super triggers, mana comparison, tap all and Sasage.');

for(const deck of STANDARD495_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid DDD and NEO fixture');console.log('Checked standard495 legal forties: fixed DDD payment, NEO evolution, draws, mana, grave recovery, untapping, Slayer and defensive triggers.');

for(const deck of STANDARD496_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid Silent Skill fixture');console.log('Checked standard496 legal forties: Silent Skill selection before untapping, queued effects, draws, search, ramp, shield, removal and recovery.');

for(const deck of STANDARD497_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid extended Silent Skill fixture');console.log('Checked standard497 legal forties: simultaneous silent breaks, shield exchange, hand inspection, temporary ally abilities and Dragon deployment.');

for(const deck of STANDARD498_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid filtered summon reduction fixture');console.log('Checked standard498 legal forties: alternative civilizations, printed-power requirements and both-player evolution reductions.');

for(const deck of STANDARD499_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid count reduction fixture');console.log('Checked standard499 legal forties: draw counts, mana and grave filters, optional payment amounts and water spell reduction.');

for(const deck of STANDARD500_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid two-mana-floor reduction fixture');console.log('Checked standard500 legal forties: two-mana floors, exact versus maximum aura reduction, mana summons and command attack watches.');

for(const deck of STANDARD501_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid end untap fixture');console.log('Checked standard501 legal forties: delayed spell effects, end-of-turn conditions, evolution follow-ups and flying.');

for(const deck of STANDARD502_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional attack fixture');console.log('Checked standard502 legal forties: distinct element costs, entry and spell history, draws, noncreature use, cross requirements and forced creature attacks.');

for(const deck of STANDARD503_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid ally enhancement fixture');console.log('Checked standard503 legal forties: own ally targets, Fire Hunter attacks, Shinobi boosts and stack-based draw and ramp.');

for(const deck of STANDARD504_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid preblock and mana removal fixture');console.log('Checked standard504 legal forties: cost and evolution filters, simultaneous mana removal, power sweeps and attack-time preblock removal.');

for(const deck of STANDARD505_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid shared execution tax fixture');console.log('Checked standard505 legal forties: both-player creature and spell costs, printed civilizations, stacking, reductions and ignored sources.');

for(const deck of STANDARD506_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid total power removal fixture');console.log('Checked standard506 legal forties: total current power limits, simultaneous destruction, count limits, optional choices and trigger variants.');

for(const deck of STANDARD507_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid legacy death trigger fixture');console.log('Checked standard507 legal forties: legacy death triggers, simultaneous sweeps, named mana deployment and own shield movement.');

for(const deck of STANDARD508_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid evolution and tapped-count fixture');console.log('Checked standard508 legal forties: evolution or linked Gods, conditional self grants and three tapped allies at turn end.');

for(const deck of STANDARD509_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid block and conditional battle fixture');console.log('Checked standard509 legal forties: opponent choices, block triggers, other Guardians, exact current power, Oni Time and shield-conditioned removal.');

for(const deck of STANDARD510_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid modal death and multicolor fixture');console.log('Checked standard510 legal forties: modal death triggers, grave recovery, hand cycling, multiple untaps and mono or multicolor removal.');

for(const deck of STANDARD511_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid first attack watcher fixture');console.log('Checked standard511 legal forties: first-attack power, unblockable and slayer grants, reveal and ramp, extra shield breaks and attacker identity.');

for(const deck of STANDARD512_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid spell-control and evolution fixture');console.log('Checked standard512 legal forties: spell color taxes and locks, evolution protection, entry draw, reusable spell and unlimited deck copies.');

for(const deck of STANDARD513_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid cost-budget removal fixture');console.log('Checked standard513 legal forties: inclusive total-cost removal, revolution shield conditions and draw-before-deployment.');

for(const deck of STANDARD514_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid public top-card branching fixture');console.log('Checked standard514 legal forties: public top-card reveal, conditional deployment, optional reveal, hand or mana branches and evolution bases.');

for(const deck of STANDARD515_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid targeted power and extra-break fixture');console.log('Checked standard515 legal forties: targeted power, Power Attacker, unblockable, extra shield breaks, leave triggers and mana civilization counts.');

for(const deck of STANDARD516_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional ramp and recovery fixture');console.log('Checked standard516 legal forties: conditional tapped ramp, recovery across mana and grave, death or entry deployment and canonical print deduplication.');

for(const deck of STANDARD517_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional discard-and-draw fixture');console.log('Checked standard517 legal forties: mandatory self-discard, actual-discard conditions, civilization and race qualifiers, shield G Strike and speed attacker.');

for(const deck of STANDARD518_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid effect-battle and ninja fixture');console.log('Checked standard518 legal forties: forced and optional effect battles, creature shield trigger, bottom-deck removal, draw continuation and Ninja Strike eight.');

for(const deck of STANDARD519_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid targeted power, Slayer and attack-tap fixture');console.log('Checked standard519 legal forties: other-creature power boosts, Slayer grants, Guardman, creature shield trigger and optional attack-time taps.');

for(const deck of STANDARD520_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional milling and grave recovery fixture');console.log('Checked standard520 legal forties: conditional attack-time mill, unblockable, untap, Power Attacker and D2-field grave recovery.');

for(const deck of STANDARD521_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid next-start blocker grant and attack-tap fixture');console.log('Checked standard521 legal forties: next-own-start blocker and power grants, spell and leave effects, creature shield trigger and either-player Dark or Fire attack taps.');

for(const deck of STANDARD522_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid mana-count comparison and public top-spell fixture');console.log('Checked standard522 legal forties: opponent-mana cost sweeps, strict physical mana comparisons, public spell recovery on attack, NEO evolution and Kirifuda Dash.');

for(const deck of STANDARD523_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid mana-bound deployment and creature-only free-summon fixture');console.log('Checked standard523 legal forties: mana-bound grave and mana deployment, mandatory and optional choices, creature-only free summons, NEO and Star evolution, and Shinkalize.');

for(const deck of STANDARD524_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid opponent-use blocker watcher fixture');console.log('Checked standard524 legal forties: actual opposing summons and spell casts, temporary self-blocker grants, non-summon exclusions and pending source identity.');

for(const deck of STANDARD525_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid after-battle self-destruction and physical-unit tracking fixture');console.log('Checked standard525 legal forties: shield-trigger blockers, after-battle self destruction, win triggers, EX-life and physical-unit identity.');

for(const deck of STANDARD526_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional entry-speed and whole-field power reduction fixture');console.log('Checked standard526 legal forties: conditional entry milling, temporary speed attacker, opposing power reduction, shield triggers, NEO evolution and grave recovery.');

for(const deck of STANDARD527_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid ordered entry and shield-conditioned power reduction fixture');console.log('Checked standard527 legal forties: independent entry ordering, multicolor mana conditions, mandatory discard and draw, optional recovery, Oni Time and creature shield triggers.');

for(const deck of STANDARD528_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid first-attack disruption and conditional untap fixture');console.log('Checked standard528 legal forties: first-attack tap locks and opponent discard, Labyrinth entry taps, hand-conditioned untap and draw, battle power and B.A.D. delayed destruction.');

for(const deck of STANDARD529_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid field conditions and mana-count deployment fixture');console.log('Checked standard529 legal forties: own-field discard and draw, simultaneous opposite power changes, fixed-count tapped ramp, Mana Birth nine and mana-bound Outrage deployment.');

for(const deck of STANDARD530_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid judge deployment and top-library Cyber Lord fixture');console.log('Checked standard530 legal forties: single-judge mana and grave deployment, optional dragon searches, top-two Cyber Lord selection and library ordering.');

for(const deck of STANDARD531_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid typed library search fixture');console.log('Checked standard531 legal forties: evolution and nature searches, God or Phoenix recovery, Horn Beast evolution, after-battle destruction and judge-enabled Heavens shield additions.');

for(const deck of STANDARD532_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid library deployment and delayed destruction fixture');console.log('Checked standard532 legal forties: optional death searches, capped top-library deployment, Hunter and Dragon conjunction, B.A.D., hunting and delayed destruction.');

for(const deck of STANDARD533_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid shield recovery and mana stacking fixture');console.log('Checked standard533 legal forties: EX-life, Mach Fighter and G-Strike, current-power death sweeps, ordered mana returns, shield recovery and creature triggers.');

for(const deck of STANDARD534_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid mana count and conditional Slayer fixture');console.log('Checked standard534 legal forties: mana creature reductions, civilization payment, Mana Armament and color-qualified Slayer.');

for(const deck of STANDARD535_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid shield group recovery fixture');console.log('Checked standard535 legal forties: multiple shield group selection, optional recovery, card-only recovery, G-Strike, Shield Saver and Abyss Rush.');

for(const deck of STANDARD536_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid moon and defensive trigger fixture');console.log('Checked standard536 legal forties: physical shield departures, Oshioki Moon, block judging, temporary power, conditional blockers and mandatory end untap.');

for(const deck of STANDARD537_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid delayed shield and untap fixture');console.log('Checked standard537 legal forties: source-independent scheduled abilities, next-own-turn shield recovery, end-turn hand shielding, judge-delayed group untap and all-shield reset.');

for(const deck of STANDARD538_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid own creature count and target fixture');console.log('Checked standard538 legal forties: dragon and tapped creature counts, simultaneous target selection, repeated judging and strict below-cost mana removal.');

for(const deck of STANDARD539_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid Joker zone-count fixture');console.log('Checked standard539 legal forties: Joker counts across zones, mana summons, conditional entry draws and static grants.');

for(const deck of STANDARD540_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid Joker attack fixture');console.log('Checked standard540 legal forties: player attack permissions and obligations, conditional first-attack untaps, battle-only Joker power and spell discounts.');

for(const deck of STANDARD541_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional first-attack fixture');console.log('Checked standard541 legal forties: unconditional, discard, multicolor, evolution and own creature-to-shield conditions on first attacks, Star and NEO evolution, Oni Time death effects and G-Strike.');

for(const deck of STANDARD542_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid delayed attack untap fixture');console.log('Checked standard542 legal forties: attack-end scheduling, source-independent delayed untaps, D2 field, facedown mana, Accel and optional ally sacrifice.');

for(const deck of STANDARD543_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid Shinka delayed fixture');console.log('Checked standard543 legal forties: Shinka first attacks, delayed untaps, next-start protection and evolution search.');

for(const deck of STANDARD544_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid Shinka host fixture');console.log('Checked standard544 legal forties: evolved host costs and fights, grave-count power reduction, revealed evolution search and shield comparisons.');

for(const deck of STANDARD545_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid GS reveal fixture');console.log('Checked standard545 legal forties: GS reveal triggers, Shinka modes, grave shuffle, optional full-hand discard and end-turn mill recovery.');

for(const deck of STANDARD546_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid forced attack fixture');console.log('Checked standard546 legal forties: scoped attack obligations, attacked-source auras, GGG replacement, opponent-start triggers and Fire space charge.');

for(const deck of STANDARD547_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid tamaseed revival fixture');console.log('Checked standard547 legal forties: tamaseed sacrifices, grave deployment, creature-or-seed targets, owner shields and seed turn triggers.');

for(const deck of STANDARD548_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid matching-tamaseed fixture');console.log('Checked standard548 legal forties: same-name seed entry watches, independent trigger ordering, Shield Triggers and creature-or-seed cost limits.');

for(const deck of STANDARD549_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional resource fixture');console.log('Checked standard549 legal forties: independent hand, mana and shield comparisons, other tamaseeds, seed modal removal and element shielding.');

for(const deck of STANDARD550_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid total-cost deployment fixture');console.log('Checked standard550 legal forties: inclusive total-cost deployment, card-count caps, mixed origins, race filters and evolution ordering.');

for(const deck of STANDARD551_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional deployment fixture');console.log('Checked standard551 legal forties: grave sympathy, element revival, hand and mana budgets, delayed destruction and death-triggered speed attackers.');

for(const deck of STANDARD552_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid library deployment fixture');console.log('Checked standard552 legal forties: full-library searches, top-four deployment, inclusive cost caps, tapped entry, bottom order and death triggers.');

for(const deck of STANDARD553_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid cost removal fixture');console.log('Checked standard553 legal forties: conditional triggers, inclusive total costs, dragon mana counts and shared destinations.');

for(const deck of STANDARD554_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid shield resource fixture');console.log('Checked standard554 legal forties: grouped shield recovery, delayed recovery, shield mana and dynamic Oni Time.');

for(const deck of STANDARD555_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid spell reuse fixture');console.log('Checked standard555 legal forties: grave and hand casting, spell finish destinations, mandatory choices and current restrictions.');

for(const deck of STANDARD556_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid attack spell reuse fixture');console.log('Checked standard556 legal forties: spell watches, optional mills, dark spell face filters, unrestricted grave casting and NEO attack watches.');

for(const deck of STANDARD557_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid group reinforcement fixture');console.log('Checked standard557 legal forties: additive breaks, conditional speed, low cost elements and shield mana.');

for(const deck of STANDARD558_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid Marshall Touch fixture');console.log('Checked standard558 legal forties: optional allied returns, visible cost snapshots, source-independent rewards, Mana Birth and Shield Trigger.');

for(const deck of STANDARD559_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid blocked attack fixture');console.log('Checked standard559 legal forties: being-blocked triggers, effect break interruption, optional ramps, untapping and canonical print names.');

for(const deck of STANDARD560_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid summon support fixture');console.log('Checked standard560 legal forties: optional aura amounts, creature and seed providers, mana conditions, remaining hand counts and Beat Jockey watches.');

for(const deck of STANDARD561_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid counted power fixture');console.log('Checked standard561 legal forties: battlefield civilizations, hand counts, tribal grave counts, tamaseed power and temporary spell boosts.');

for(const deck of STANDARD562_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid delayed untap fixture');console.log('Checked standard562 legal forties: Kira blocker aura, end-step choices, multiple delayed targets, untap locks and charger completion.');

for(const deck of STANDARD563_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional NEO fixture');console.log('Checked standard563 legal forties: normal and NEO summons, conditional power, entry effects, battle-win breaks and last-known evolution state.');

for(const deck of STANDARD564_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid Bara fixture');console.log('Checked standard564 legal forties: distinct element costs, conditional power and auras, independent entry triggers, end effects and source departure.');

for(const deck of STANDARD565_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid opponent turn and protection fixture');console.log('Checked standard565 legal forties: opponent start and end, attack history, temporary protection and face-up shields.');

for(const deck of STANDARD566_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid Evo Charger fixture');console.log('Checked standard566 legal forties: Evo Charger mana completion, evolution sources, grave top ordering, evolution search and two-turn attack restrictions.');

for(const deck of STANDARD567_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid player attack restriction fixture');console.log('Checked standard567 legal forties: separate power and player attack durations, Revolution Two, tapped mana and allied tribe requirements.');

for(const deck of STANDARD568_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional alternative summon fixture');console.log('Checked standard568 legal forties: distinct payment colors, printed card identity, conditional paid summons, NEO evolution and origin permissions.');

for(const deck of STANDARD569_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid relative-power blocking fixture');console.log('Checked standard569 legal forties: relative blocker power, temporary spell restrictions, nature auras and mana armor.');

for(const deck of STANDARD570_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid conditional blocking fixture');console.log('Checked standard570 legal forties: evolution, non-evolution opponent, Revolution Two and conditional blocking power.');

for(const deck of STANDARD571_DECKS)if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40)throw Error('Invalid Saver fixture');console.log('Checked standard571 legal forties: Saver destruction replacements, current power, race and evolution conditions, and tamaseed sources.');

for(const deck of STANDARD572_DECKS){
  if(validateDeck(deck).length||registry.coverage(deck).unsupported||deck.cards.reduce((n,c)=>n+c.count,0)!==40){
    throw Error('Invalid Ultra Saver fixture');
  }
}
console.log('Checked standard572 legal forties: normal and Ultra Saver conditions and replacement destinations.');

if(validateDeck(STANDARD573_DECK).length||registry.coverage(STANDARD573_DECK).unsupported||STANDARD573_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid Saver and cost reduction fixture');
}
console.log('Checked standard573 legal forty: civilization, tribe, optional summon reduction and Saver.');

if(validateDeck(STANDARD574_DECK).length||registry.coverage(STANDARD574_DECK).unsupported||STANDARD574_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid legacy Saver fixture');
}
console.log('Checked standard574 legal forty: grave movement, other creatures, and consecutive-turn restriction.');

if(validateDeck(STANDARD575_DECK).length||registry.coverage(STANDARD575_DECK).unsupported||STANDARD575_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid destruction destination fixture');
}
console.log('Checked standard575 legal forty: mandatory and optional destruction destinations and tapped mana.');

if(validateDeck(STANDARD576_DECK).length||registry.coverage(STANDARD576_DECK).unsupported||STANDARD576_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid element destruction fixture');
}
console.log('Checked standard576 legal forty: element sweeps, optional mana replacements, and Snow Fairy deployment.');

if(validateDeck(STANDARD577_DECK).length||registry.coverage(STANDARD577_DECK).unsupported||STANDARD577_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid battle-zone protection fixture');
}
console.log('Checked standard577 legal forty: conditional battle-zone replacements and mandatory blockers.');

if(validateDeck(STANDARD579_DECK).length||registry.coverage(STANDARD579_DECK).unsupported||STANDARD579_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid battle-card selection fixture');
}
console.log('Checked standard579 legal forty: card-targeted removal and reconstructed evolution stacks.');

if(validateDeck(STANDARD580_DECK).length||registry.coverage(STANDARD580_DECK).unsupported||STANDARD580_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid card choice order fixture');
}
console.log('Checked standard580 legal forty: card choice order, opponent destinations, and conditional effects.');

if(validateDeck(STANDARD581_DECK).length||registry.coverage(STANDARD581_DECK).unsupported||STANDARD581_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid cross-zone card selection fixture');
}
console.log('Checked standard581 legal forty: selection across zones and turn-player choices.');

if(validateDeck(STANDARD582_DECK).length||registry.coverage(STANDARD582_DECK).unsupported||STANDARD582_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid mana selection fixture');
}
console.log('Checked standard582 legal forty: mana selection, movement and entry tapped.');

if(validateDeck(STANDARD583_DECK).length||registry.coverage(STANDARD583_DECK).unsupported||STANDARD583_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid grave-to-mana and conditional ramp fixture');
}
console.log('Checked standard583 legal forty: grave-to-mana recovery and conditional ramp.');

if(validateDeck(STANDARD584_DECK).length||registry.coverage(STANDARD584_DECK).unsupported||STANDARD584_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid hand cycling and conditional discard fixture');
}
console.log('Checked standard584 legal forty: hand cycling and conditional discard.');

if(validateDeck(STANDARD585_DECK).length||registry.coverage(STANDARD585_DECK).unsupported||STANDARD585_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid shield inspection and exchange fixture');
}
console.log('Checked standard585 legal forty: private shield inspection and shield exchanges.');

if(validateDeck(STANDARD586_DECK).length||registry.coverage(STANDARD586_DECK).unsupported||STANDARD586_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid effect battles and battle victory fixture');
}
console.log('Checked standard586 legal forty: effect battles, battle victories and battle power.');

if(validateDeck(STANDARD587_DECK).length||registry.coverage(STANDARD587_DECK).unsupported||STANDARD587_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid battle-win and untap fixture');
}
console.log('Checked standard587 legal forty: forced battle wins, first victories and untap costs.');

if(validateDeck(STANDARD588_DECK).length||registry.coverage(STANDARD588_DECK).unsupported||STANDARD588_DECK.cards.reduce((n,c)=>n+c.count,0)!==40){
  throw Error('Invalid battle victory and hand deployment fixture');
}
console.log('Checked standard588 legal forty: battle-win declarations, replacement and repeat battles.');
